import { chromium } from "@playwright/test"

const browser = await chromium.launch({ headless: true, executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" })
const origin = "http://127.0.0.1:5173"
const shots = process.env.TEMP.replaceAll("\\", "/")
const paths = ["/", "/dashboard", "/ats", "/mock-interview", "/login", "/register"]
const viewports = [1440, 1024, 768, 375]
const report = []
const errors = []
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
await context.addInitScript(() => localStorage.setItem("token", "ui-audit-token"))
await context.route("**/api/**", async (route) => {
    const url = route.request().url()
    if (url.endsWith("/api/auth/get-me")) return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ user: { username: "Audit User", email: "audit@example.com" } }) })
    if (url.endsWith("/api/analytics")) return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ analytics: { overview: {}, atsTrend: [], interviewTrend: [], weakestSkills: [], strongestSkills: [], activityTimeline: [], recentReports: [] } }) })
    if (url.endsWith("/api/ats")) return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ analyses: [] }) })
    if (url.endsWith("/api/ats/sources") || url.endsWith("/api/interview/sources")) return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ sources: [] }) })
    if (url.endsWith("/api/interview/")) return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ interviewReports: [] }) })
    return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({}) })
})
const page = await context.newPage()
page.on("pageerror", (error) => errors.push(error.message))
page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()) })
page.on("requestfailed", (request) => errors.push(`${request.url()} ${request.failure()?.errorText}`))

const selectors = [".page-header", ".interview-card", ".feature-header", ".feature-page", ".ats-form", ".analysis-history", ".feature-grid", ".dashboard-page", ".overview-grid", ".dashboard-grid", ".mock-page", ".mock-hero", ".mock-start-section", ".mock-layout", ".interview-page", ".interview-header", ".site-footer__inner"]
for (const path of paths) {
    for (const width of viewports) {
        await page.setViewportSize({ width, height: 1000 })
        await page.goto(`${origin}${path}`, { waitUntil: "networkidle" })
        await page.waitForTimeout(250)
        const data = await page.evaluate((querySelectors) => ({
            scrollWidth: document.documentElement.scrollWidth,
            innerWidth,
            documentBg: getComputedStyle(document.body).backgroundColor,
            elements: querySelectors.flatMap((selector) => [...document.querySelectorAll(selector)].map((element) => {
                const rect = element.getBoundingClientRect()
                const style = getComputedStyle(element)
                return { selector, x: Math.round(rect.x), width: Math.round(rect.width), right: Math.round(innerWidth - rect.right), bg: style.backgroundColor }
            }))
        }), selectors)
        report.push({ path, width, ...data })
        if (width === 1440 || width === 375) await page.screenshot({ path: `${shots}/cerevix-before-${path === "/" ? "plans" : path.slice(1)}-${width}.png`, fullPage: true })
    }
}
console.log(JSON.stringify({ report, errors }, null, 2))
await browser.close()
