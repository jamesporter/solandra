import { expect, test, type Page } from "playwright/test"

test.describe.configure({ timeout: 90000 })

const ready = (page: Page) =>
  expect(page.getByText("Ready", { exact: true })).toBeVisible({
    timeout: 30000,
  })
const code = (page: Page) => page.getByRole("textbox", { name: "Python code" })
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

test("Python loads on demand, completes Solandra calls and reports sketch errors", async ({
  page,
}) => {
  const downloads: string[] = []
  page.on("request", (request) => {
    if (
      request.url().includes("pyodide.asm.") &&
      request.url().endsWith(".wasm")
    )
      downloads.push(request.url())
  })
  await page.goto("/editor")
  await ready(page)
  await page.goto("/")
  const python = page.getByRole("link", { name: "Python", exact: true })
  await expect(python).toHaveAttribute("href", "/python-editor")
  expect(downloads).toHaveLength(0)
  await python.click()
  await ready(page)
  expect(downloads).toHaveLength(1)
  expect(new URL(downloads[0]).origin).toBe(new URL(page.url()).origin)
  const before = await pixel(page)
  await page.getByRole("switch").click()
  await edit(page, "p")
  await page.keyboard.type(".set_fill")
  await page
    .getByRole("option", { name: /set_fill_color/ })
    .first()
    .click()
  await expect(code(page)).toHaveText("p.set_fill_color")
  await edit(page, "p.background(120, 100, 50)")
  await expect(page.getByText("Edited", { exact: true })).toBeVisible()
  expect(await pixel(page)).toEqual(before)
  await page.keyboard.press("Control+Enter")
  await expect.poll(() => pixel(page)).toEqual([0, 255, 0, 255])
  await page.getByRole("switch").click()
  const alert = page.locator("main").getByRole("alert")
  await edit(page, "x = 4\nif x")
  await expect(alert).toContainText("SyntaxError")
  await expect(alert).toContainText("Line 2")
  await edit(page, "raise ValueError('oops')")
  await expect(alert).toContainText("ValueError: oops")
  expect(await pixel(page)).toEqual([0, 255, 0, 255])
  await edit(page, "p.background(0, 100, 50)")
  await expect.poll(() => pixel(page)).toEqual([255, 0, 0, 255])
  await expect(alert).toBeHidden()
  await edit(
    page,
    "assert 'last' not in globals()\nlast = p.t\np.background(240 if last else 120, 100, 50)"
  )
  await expect.poll(() => pixel(page)).toEqual([0, 255, 0, 255])
  await page.getByRole("button", { name: "Animate" }).click()
  await expect.poll(() => pixel(page)).toEqual([0, 0, 255, 255])
  await page.getByRole("button", { name: "Pause" }).click()
  await ready(page)
  expect(await pixel(page)).toEqual([0, 0, 255, 255])
  expect(downloads).toHaveLength(1)
})

test("all 40 Python examples render distinct, nonempty sketches", async ({
  page,
}) => {
  await page.goto("/python-editor")
  await ready(page)
  const menu = page.getByRole("button", { name: "Examples" })
  await menu.click()
  const choices = page.locator("dialog section button")
  await expect(choices).toHaveCount(40)
  const images = new Set<string>()
  for (let index = 0; index < 40; index++) {
    if (index) await menu.click()
    const choice = choices.nth(index)
    const name = await choice.innerText()
    await choice.click()
    await expect(page.locator("canvas")).toHaveAttribute("aria-label", name)
    await ready(page)
    const sample = await page.locator("canvas").evaluate((el) => {
      const small = document.createElement("canvas")
      small.width = small.height = 32
      const ctx = small.getContext("2d")!
      ctx.drawImage(el as HTMLCanvasElement, 0, 0, 32, 32)
      const pixels = new Uint32Array(ctx.getImageData(0, 0, 32, 32).data.buffer)
      return { colors: new Set(pixels).size, url: small.toDataURL() }
    })
    expect(sample.colors, name).toBeGreaterThan(1)
    expect(images.has(sample.url), name).toBe(false)
    images.add(sample.url)
  }
})

test("mobile Python sketches run in isolation and recover after timeouts", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 790 })
  await page.goto("/python-editor")
  await ready(page)
  await expect(page.locator("iframe[sandbox]")).toHaveAttribute(
    "sandbox",
    "allow-scripts"
  )
  await edit(
    page,
    "import js\nassert not hasattr(js, 'document')\nassert not hasattr(js, 'fetch')\np.background(0, 0, 100)"
  )
  await expect.poll(() => pixel(page)).toEqual([255, 255, 255, 255])
  await page.getByRole("button", { name: "Code only" }).click()
  await expect(page.locator("canvas")).toBeHidden()
  await edit(page, "while True:\n    pass")
  await expect(page.locator("main").getByRole("alert")).toContainText(
    "infinite loop",
    { timeout: 10000 }
  )
  await edit(page, "p.background(0, 0, 0)")
  await expect
    .poll(() => pixel(page), { timeout: 30000 })
    .toEqual([0, 0, 0, 255])
  await page.getByRole("button", { name: "Split view" }).click()
  await expect(page.locator("canvas")).toBeVisible()
  await expect(code(page)).toContainText("p.background(0, 0, 0)")
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375
  )
})
