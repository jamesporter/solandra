import { expect, test } from "playwright/test"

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

test("the CRT stack starts paused with reduced motion and can be shuffled and played", async ({
  page,
}) => {
  test.skip(
    !(await page.evaluate(
      () => !!document.createElement("canvas").getContext("webgl2")
    )),
    "WebGL 2 is unavailable"
  )
  await page.emulateMedia({ reducedMotion: "reduce" })
  const errors: Error[] = []
  page.on("pageerror", (error) => errors.push(error))
  await page.goto("/")
  const stack = page.getByRole("img", { name: /CRT monitors/ })
  await expect(stack).toHaveAttribute("data-ready", "true", { timeout: 15000 })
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
