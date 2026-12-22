import { test, expect, type Page } from "playwright/test"

const ready = (page: Page) => page.getByText("Ready", { exact: true })
const code = (page: Page) =>
  page.getByRole("textbox", { name: "JavaScript code" })
const pixel = (page: Page) =>
  page
    .locator("canvas")
    .evaluate((canvas) =>
      Array.from(
        (canvas as HTMLCanvasElement).getContext("2d")!.getImageData(0, 0, 1, 1)
          .data
      )
    )
async function edit(page: Page, value: string) {
  await code(page).focus()
  await page.keyboard.press("Control+a")
  await page.keyboard.insertText(value)
}

test("edit links and the example menu load runnable JavaScript", async ({
  page,
}) => {
  await page.goto("/view?category=Highlights&sketch=13")
  await expect(page.getByRole("heading", { name: "More Arcs" })).toBeVisible()
  await page.getByRole("link", { name: "Edit", exact: true }).click()
  await expect(ready(page)).toBeVisible()
  await expect(code(page)).toContainText("new HollowArc")
  await expect(code(page)).not.toContainText("SCanvas")
  await page.getByRole("button", { name: "Examples" }).click()
  await page.getByRole("searchbox").fill("Measure")
  await page.getByRole("button", { name: "Measure", exact: true }).click()
  await expect(code(page)).toContainText("s.measureText")
  await expect(code(page)).not.toContainText("as const")
  await expect(ready(page)).toBeVisible()
})

test("Solandra completion, manual run and live updates stay local", async ({
  page,
}) => {
  await page.goto("/editor")
  await expect(ready(page)).toBeVisible()
  const before = await pixel(page)
  await page.getByRole("switch", { name: "Auto-run" }).click()
  await edit(page, "p")
  await page.keyboard.type(".backg")
  await page
    .getByRole("option", { name: /^background\b/ })
    .first()
    .click()
  await expect(code(page)).toHaveText("p.background")
  await page.keyboard.insertText("(0, 100, 50)")
  await expect(page.getByText("Edited", { exact: true })).toBeVisible()
  expect(await pixel(page)).toEqual(before)
  await page.keyboard.press("Control+Enter")
  await expect.poll(() => pixel(page)).toEqual([255, 0, 0, 255])
  await page.getByRole("switch").click()
  await edit(page, "p.background(120, 100, 50)")
  await expect.poll(() => pixel(page)).toEqual([0, 255, 0, 255])
  await page.reload()
  await expect(ready(page)).toBeVisible()
  expect(await pixel(page)).toEqual(before)
})

test("sandbox blocks page and network access, stops loops, and recovers", async ({
  page,
  context,
}) => {
  let escaped = false
  await context.route("**/blocked-test", (route) => {
    escaped = true
    return route.abort()
  })
  await page.goto("/editor?code=throw%20Error()")
  await expect(ready(page)).toBeVisible()
  await edit(
    page,
    `
    if (typeof document !== "undefined" || typeof localStorage !== "undefined" || self.origin !== "null") throw Error("Site access")
    fetch("http://localhost:3000/blocked-test").catch(() => {})
    p.background(0, 0, 100)
  `
  )
  await expect.poll(() => pixel(page)).toEqual([255, 255, 255, 255])
  await edit(page, "while (true) {}")
  const alert = page.locator("main").getByRole("alert")
  await expect(alert).toContainText("infinite loop", { timeout: 9000 })
  expect(escaped).toBe(false)
  await edit(page, 'throw new Error("oops")')
  await expect(alert).toContainText("oops")
  await edit(page, "p.background(0, 0, 0)")
  await expect.poll(() => pixel(page)).toEqual([0, 0, 0, 255])
  await expect(alert).toBeHidden()
})

test("mobile layout can hide and restore both panes without losing edits", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 790 })
  await page.goto("/editor")
  await expect(ready(page)).toBeVisible()
  await edit(page, "p.background(90, 90, 90)")
  const canvas = page.locator("canvas")
  expect((await canvas.boundingBox())!.y).toBeLessThan(
    (await code(page).boundingBox())!.y
  )
  await page.getByRole("button", { name: "Collapse code" }).click()
  await expect(code(page)).toBeHidden()
  await page.getByRole("button", { name: "Collapse sketch" }).click()
  await expect(canvas).toBeHidden()
  await page.getByRole("button", { name: "Restore both panes" }).click()
  await expect(canvas).toBeVisible()
  await expect(code(page)).toHaveText("p.background(90, 90, 90)")
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375
  )
})
