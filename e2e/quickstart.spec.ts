import { readFile } from "node:fs/promises"
import { expect, test } from "playwright/test"
import JSZip from "jszip"

test("customise, copy and save the first sketch", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await page.goto("/")
  await page.getByRole("link", { name: "Draw your first sketch" }).click()
  await expect(page).toHaveURL(/\/docs\/quickstart$/)

  const canvas = page.locator("canvas")
  const pixels = () => canvas.evaluate((c: HTMLCanvasElement) => c.toDataURL())
  const source = page
    .locator(".article-page pre")
    .filter({ hasText: "export function draw" })
  const readme = await readFile("README.md", "utf8")
  const example = readme.match(/^```ts\r?\n([\s\S]*?)^```/m)![1]
  await expect(source).toHaveText(example)
  await expect
    .poll(() =>
      canvas.evaluate(
        (c: HTMLCanvasElement) =>
          c.getContext("2d")!.getImageData(0, 0, 1, 1).data[3]
      )
    )
    .toBe(255)
  const original = await pixels()
  await page.getByRole("button", { name: "Next seed" }).click()
  await expect.poll(async () => (await pixels()) !== original).toBe(true)
  await page.getByRole("slider", { name: /Tiles per side/ }).press("ArrowRight")
  await expect(source).toContainText("draw(canvas, 43, 9)")
  await page.getByRole("button", { name: "Copy code" }).click()
  const copied = await page.evaluate(() => navigator.clipboard.readText())
  expect(copied).toEqual(await source.textContent())

  const project = page.waitForEvent("download")
  await page.getByRole("button", { name: "Download project" }).click()
  const zip = await JSZip.loadAsync(
    await readFile(await (await project).path())
  )
  expect(await zip.file("src/main.ts")!.async("string")).toEqual(copied)
  expect(await zip.file("index.html")!.async("string")).toContain(
    'src="/src/main.ts"'
  )
  const pkg = JSON.parse(await zip.file("package.json")!.async("string"))
  expect(pkg.dependencies.solandra).toBeTruthy()
  expect(pkg.scripts.dev).toBe("vite")

  const image = page.waitForEvent("download")
  await page.getByRole("button", { name: "Save PNG" }).click()
  const png = await image
  expect(png.suggestedFilename()).toBe("solandra-43-9.png")
  const data = await readFile(await png.path(), "base64")
  expect("data:image/png;base64," + data === (await pixels())).toBe(true)

  await page.getByRole("button", { name: "Reset", exact: true }).click()
  await expect(source).toHaveText(example)
  await expect.poll(async () => (await pixels()) === original).toBe(true)
})

test("the original quickstart URL serves the guide on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/quickstart")
  await expect(
    page.getByRole("heading", { name: "Getting Started" })
  ).toBeVisible()
  await expect(
    page.getByRole("button", { name: "Download project" })
  ).toBeVisible()
  await expect(
    page.getByRole("button", { name: /Contents Get Started/ })
  ).toBeVisible()
  await expect(page.locator(".article-page")).toContainText('from "solandra"')
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth)
  ).toBeLessThanOrEqual(390)
})
