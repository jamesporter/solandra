import { expect, test, type Page } from "playwright/test"
import { version } from "../package.json"

test("the homepage links the agent guide and remembers the install command", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await page.goto("/")
  await expect(page.getByRole("link", { name: "llm.md" })).toHaveAttribute(
    "href",
    "https://github.com/jamesporter/solandra/blob/main/llm.md"
  )

  const pkg = version.includes("-rc.") ? "solandra@rc" : "solandra"
  const manager = (name: string) =>
    page.getByRole("button", { name, exact: true })
  await expect(manager("pnpm")).toHaveAttribute("aria-pressed", "true")
  await expect(page.getByText(`pnpm add ${pkg}`, { exact: true })).toBeVisible()

  await manager("npm").click()
  await expect(page.getByText(`npm i ${pkg}`, { exact: true })).toBeVisible()
  await manager("yarn").click()
  await page.reload()
  await expect(manager("yarn")).toHaveAttribute("aria-pressed", "true")
  await expect(page.getByText(`yarn add ${pkg}`, { exact: true })).toBeVisible()
  await page.getByRole("button", { name: "Copy install command" }).click()
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toBe(`yarn add ${pkg}`)
})

test("the hero links to the standalone slideshow even without WebGL", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.addInitScript(() => {
    const canvas = HTMLCanvasElement.prototype
    canvas.getContext = new Proxy(Reflect.get(canvas, "getContext"), {
      apply(target, receiver, args) {
        return args[0] === "webgl2"
          ? null
          : Reflect.apply(target, receiver, args)
      },
    })
  })
  await page.goto("/")
  const stack = page.getByRole("img", { name: /CRT monitors/ })
  await expect(stack).toBeVisible()
  await expect(stack).toHaveCSS("background-image", /monitors.webp/)
  await expect(
    page.getByRole("button", { name: "Shuffle sketches" })
  ).toHaveCount(0)
  await expect(page.getByRole("button", { name: "Next artwork" })).toHaveCount(
    0
  )
  await page.getByRole("link", { name: "View slideshow" }).click()
  await expect(page.getByRole("button", { name: "Next artwork" })).toBeVisible()
})

async function loadPausedStack(page: Page) {
  test.skip(
    !(await page.evaluate(
      () => !!document.createElement("canvas").getContext("webgl2")
    )),
    "WebGL 2 is unavailable"
  )
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")
  const stack = page.getByRole("img", { name: /CRT monitors/ })
  await expect(stack).toHaveAttribute("data-ready", "true", { timeout: 15000 })
  return stack
}

test("the CRT stack starts paused with reduced motion and can be shuffled and played", async ({
  page,
}) => {
  const errors: Error[] = []
  page.on("pageerror", (error) => errors.push(error))
  const stack = await loadPausedStack(page)
  const play = page.getByRole("button", { name: "Play sketches" })
  await expect(play).toBeVisible()
  const before = await stack.screenshot()
  await page.getByRole("button", { name: "Shuffle sketches" }).click()
  await expect
    .poll(async () => !(await stack.screenshot()).equals(before))
    .toBe(true)
  const shuffled = await stack.screenshot()
  await play.click()
  await expect
    .poll(async () => !(await stack.screenshot()).equals(shuffled))
    .toBe(true)
  await page.getByRole("button", { name: "Pause sketches" }).click()
  await expect(play).toBeVisible()
  expect(errors).toEqual([])
})

test.describe("monitor zoom", () => {
  test("only TVs show a pointer and a second click restores the stack", async ({
    page,
  }) => {
    await loadPausedStack(page)
    const scene = page.locator("[data-zoomed]")
    const canvas = scene.locator("canvas")
    const box = await canvas.boundingBox()
    // The background above the bottom-left monitor, then its glass.
    await canvas.hover({ position: { x: 10, y: 10 } })
    await expect(canvas).toHaveCSS("cursor", "auto")
    const position = { x: box!.width * 0.19, y: box!.height * 0.77 }
    await canvas.hover({ position })
    await expect(canvas).toHaveCSS("cursor", "pointer")
    const overview = await canvas.screenshot()
    await canvas.click({ position })
    await expect(scene).toHaveAttribute("data-zoomed", "true")
    await expect
      .poll(async () => !(await canvas.screenshot()).equals(overview))
      .toBe(true)
    await canvas.click()
    await expect(scene).toHaveAttribute("data-zoomed", "false")
    await expect
      .poll(async () => (await canvas.screenshot()).equals(overview))
      .toBe(true)
  })

  test.describe("mobile", () => {
    test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })
    test("touch zoom keeps the controls in place and usable", async ({
      page,
    }) => {
      await loadPausedStack(page)
      const scene = page.locator("[data-zoomed]")
      const canvas = scene.locator("canvas")
      const shuffle = page.getByRole("button", { name: "Shuffle sketches" })
      const slideshow = page.getByRole("link", { name: "View slideshow" })
      const initial = await shuffle.boundingBox()
      await canvas.tap()
      await expect(scene).toHaveAttribute("data-zoomed", "true")
      await expect(slideshow).toBeInViewport()
      expect(await shuffle.boundingBox()).toEqual(initial)
      // The mobile canvas extends past the viewport. Capture the visible
      // center of the screen so the screenshot stays within the page.
      const { y, height } = (await canvas.boundingBox())!
      const clip = { x: 100, y: y + height / 4, width: 190, height: height / 2 }
      const first = await page.screenshot({ clip })
      await shuffle.tap()
      await expect
        .poll(async () => !(await page.screenshot({ clip })).equals(first))
        .toBe(true)
      await page.getByRole("button", { name: "Play sketches" }).tap()
      await page.getByRole("button", { name: "Pause sketches" }).tap()
      await expect(scene).toHaveAttribute("data-zoomed", "true")
      await canvas.tap()
      await expect(scene).toHaveAttribute("data-zoomed", "false")
      await canvas.tap()
      await expect(scene).toHaveAttribute("data-zoomed", "true")
      await slideshow.tap()
      await expect(page).toHaveURL(/\/viewAll$/)
    })
  })
})
