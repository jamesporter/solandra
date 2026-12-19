import { expect, test } from "playwright/test"

test("search can be opened, navigated, and returns focus", async ({ page }) => {
  await page.goto("/")
  const searchButton = page.getByRole("button", { name: "Search Solandra" })
  await searchButton.focus()
  await page.keyboard.press("Control+k")
  const dialog = page.getByRole("dialog", { name: "Search Solandra" })
  await expect(dialog).toBeVisible()
  await page
    .getByRole("textbox", { name: "Search pages, docs and concepts" })
    .fill("quickstart")
  // "Get Started" is the quickstart doc, matched here on its hidden keywords.
  await expect(page.getByRole("option", { name: /Get Started/i })).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(dialog).toBeHidden()
  await expect(searchButton).toBeFocused()
})

test("the colour theme can be picked and is remembered", async ({ page }) => {
  await page.goto("/")
  const html = page.locator("html")
  await expect(page.getByRole("radio", { name: "System theme" })).toBeChecked()

  await page.getByRole("radio", { name: "Dark theme" }).click()
  await expect(html).toHaveClass(/dark/)

  await page.reload()
  await expect(html).toHaveClass(/dark/)
  await expect(page.getByRole("radio", { name: "Dark theme" })).toBeChecked()

  await page.getByRole("radio", { name: "Light theme" }).click()
  await expect(html).not.toHaveClass(/dark/)
})

test("the slideshow exposes keyboard-accessible controls", async ({ page }) => {
  await page.goto("/viewAll")
  await expect(
    page.getByRole("img", { name: /generative artwork/i })
  ).toBeVisible()
  await expect(
    page.getByRole("button", { name: "Previous artwork" })
  ).toBeVisible()
  await expect(
    page.getByRole("button", { name: "Pause automatic slideshow" })
  ).toBeVisible()
  await expect(page.getByRole("button", { name: "Next artwork" })).toBeVisible()
})

test("export configuration validates dimensions and offers formats", async ({
  page,
}) => {
  await page.goto("/export?sketch=0&category=Highlights")
  await expect(
    page.getByRole("heading", { name: "Export artwork" })
  ).toBeVisible()
  await page.getByLabel("Format").selectOption("image/webp")
  await expect(page.getByText("Quality: 92%")).toBeVisible()
  await page.getByLabel("Width").fill("0")
  // Scoped to main: Next's route announcer is also a role="alert" element.
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "positive whole numbers"
  )
  await expect(page.getByRole("button", { name: /Generate/ })).toBeDisabled()
})

test("the docs contents collapse on narrow viewports", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  await page.goto("/docs/shapes")

  const contents = page.getByRole("navigation")
  const introduction = contents.getByRole("link", { name: "Introduction" })
  // Collapsed by default, so the article rather than a list of links is what
  // you land on.
  await expect(introduction).toBeHidden()

  await page.getByRole("button", { name: /Contents/ }).click()
  await expect(introduction).toBeVisible()

  await introduction.click()
  await expect(
    page.getByRole("heading", { name: "Introduction to Solandra" })
  ).toBeVisible()
  await expect(contents.getByRole("link", { name: "Shapes" })).toBeHidden()

  // Wide enough for the sidebar, where the links are always on show.
  await page.setViewportSize({ width: 1280, height: 900 })
  await expect(contents.getByRole("link", { name: "Shapes" })).toBeVisible()
})

test("shader examples render images, including a sketch passed as a texture", async ({
  page,
}) => {
  const supported = await page.evaluate(
    () =>
      typeof OffscreenCanvas !== "undefined" &&
      !!new OffscreenCanvas(1, 1).getContext("webgl")
  )
  test.skip(!supported, "Offscreen WebGL is unavailable")
  const errors: Error[] = []
  page.on("pageerror", (error) => errors.push(error))
  await page.goto("/docs/shaders")
  const examples = page.locator("canvas")
  await expect(examples).toHaveCount(4)
  await expect
    .poll(
      () =>
        examples.evaluateAll((canvases) =>
          canvases.every((canvas) => {
            if (!(canvas instanceof HTMLCanvasElement)) return false
            const ctx = canvas.getContext("2d")
            if (!ctx || !canvas.width || !canvas.height) return false
            const pixel = (fraction: number) =>
              ctx.getImageData(
                Math.floor(canvas.width * fraction),
                Math.floor(canvas.height * fraction),
                1,
                1
              ).data
            const center = pixel(0.5)
            const corner = pixel(0.05)
            return (
              center[3] > 0 &&
              corner[3] > 0 &&
              center.some((value, i) => value !== corner[i])
            )
          })
        ),
      { timeout: 15000 }
    )
    .toBe(true)
  expect(errors).toEqual([])
})
