import { checkIndex } from "./index-check.mjs";
import { checkGallery } from "./gallery-check.mjs";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3189"],
  { stdio: "inherit" },
);
let browser;
try {
  for (let i = 0; i < 100; i++) {
    if (server.exitCode !== null) throw Error("Server stopped");
    if (await fetch("http://127.0.0.1:3189").catch(() => false)) break;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });

  await checkIndex(browser, "http://127.0.0.1:3189");
  await checkGallery(browser, "http://127.0.0.1:3189");
  for (const width of [320, 1440, 390]) {
    const mobile = width < 760;
    const page = await browser.newPage({
      viewport: { width, height: mobile ? 812 : 900 },
      hasTouch: mobile,
      reducedMotion: width === 320 ? "reduce" : "no-preference",
    });
    page.on("pageerror", console.error);
    await page.goto("http://127.0.0.1:3189/museum");
    async function checkName() {
      const aligned = await page.evaluate(() => {
        const title = document.querySelector("#entrance h1");
        const copy = document.querySelector(
          '#entrance [role="img"] + [aria-hidden="true"] > div',
        );
        const role = document.querySelector("#entrance p");
        const stone = "rgb(239, 238, 235)";
        return (
          getComputedStyle(title).mixBlendMode === "normal" &&
          getComputedStyle(title).color === stone &&
          getComputedStyle(copy).color === "rgb(30, 30, 30)" &&
          getComputedStyle(role).color === stone &&
          getComputedStyle(role).fontWeight === "500" &&
          title.textContent === copy.textContent &&
          Array.from(title.children).every((letter, i) => {
            const a = letter.getBoundingClientRect();
            const b = copy.children[i].getBoundingClientRect();
            return (
              Math.abs(a.left - b.left) < 0.1 && Math.abs(a.top - b.top) < 0.1
            );
          })
        );
      });
      assert.ok(aligned, "Hero name and portrait copy should align");
    }
    await page.waitForTimeout(1450);
    await checkName();
    await page.waitForTimeout(1250);
    await checkName();
    if (!mobile) {
      await page.evaluate(() => window.scrollTo(0, 200));
      await page.setViewportSize({ width: 820, height: 600 });
      await page.waitForTimeout(250);
      await checkName();
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(250);
      await checkName();
    }
    await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
    const audit = () =>
      page.evaluate(async () =>
        (await window.axe.run()).violations.map((v) => [
          v.id,
          v.nodes.map((n) => n.target),
        ]),
      );
    assert.deepEqual(await audit(), []);
    assert.equal(
      await page.locator("#guide, [aria-controls=guide]").count(),
      0,
    );
    const gaps = await page.evaluate(() => {
      const photo = document
        .querySelector("#entrance [role=img]")
        .getBoundingClientRect();
      const role = document
        .querySelector("#entrance p")
        .getBoundingClientRect();
      const cue = document
        .querySelector("#entrance p")
        .parentElement.nextElementSibling.getBoundingClientRect();
      return [
        role.top - photo.bottom,
        cue.top - role.bottom,
        cue.bottom,
        photo.height,
      ];
    });
    console.log(width, "hero measurements", gaps);
    assert.ok(Math.abs(gaps[0] - (mobile ? 40.6 : 45)) < 0.1);
    assert.ok(Math.abs(gaps[1] - (mobile ? 24.36 : 27)) < 0.1);
    assert.ok(gaps[2] + 6 <= page.viewportSize().height);
    const reduced = width === 320;
    const sweep = page.locator(".sweep");
    const position = () =>
      sweep.evaluate((el) => {
        const box = el.getBoundingClientRect();
        return [
          (box.left + box.width / 2) / innerWidth,
          (box.top + box.height / 2) / innerHeight,
        ];
      });
    const start = await position();
    assert.ok(
      start[0] >= 0.139 &&
        start[0] <= 0.861 &&
        start[1] >= 0.199 &&
        start[1] <= 0.801,
      JSON.stringify(start),
    );
    if (reduced)
      assert.ok(
        Math.abs(start[0] - 0.5) < 0.001 && Math.abs(start[1] - 0.45) < 0.001,
      );
    const portrait = page.getByRole("img", {
      name: "Portrait of Nifemi Adetiba",
    });
    const lead = portrait.locator(".lead");
    await portrait.evaluate((svg) =>
      Promise.all(
        [...svg.querySelectorAll("image")].map((img) => img.decode()),
      ),
    );
    if (mobile) {
      await portrait.tap();
      const radius = Number(
        await portrait.locator("circle").last().getAttribute("r"),
      );
      assert.ok(radius > 300 && radius <= 420);
    } else {
      await portrait.hover();
      await page.waitForTimeout(950);
      assert.equal(Number(await lead.getAttribute("r")), 380);
      const box = await portrait.boundingBox();
      await page.mouse.move(box.x + box.width * 0.75, box.y + box.height * 0.6);
      await page.waitForTimeout(200);
      assert.ok((await portrait.locator("circle").count()) > 1);
      await page.mouse.move(1, 1);
      await page.waitForTimeout(850);
      assert.equal(await portrait.locator("circle").count(), 1);
      assert.equal(Number(await lead.getAttribute("r")), 0);
    }
    if (reduced) assert.deepEqual(await position(), start);
    else assert.notDeepEqual(await position(), start);
    const button = page.getByRole("button", { name: "Open menu", exact: true });
    const cv = page.getByRole("link", { name: "Download CV" });
    async function checkToggle(toggle, label, delay) {
      const result = await toggle.evaluate((el) => {
        const strokes = [...el.querySelectorAll("i,path")];
        const letters = [...el.querySelectorAll("[data-c]")];
        return {
          label: letters.map((letter) => letter.dataset.c).join(""),
          icon: strokes.map((node) => getComputedStyle(node).animationDelay),
          roll: letters.map((node) => getComputedStyle(node).transitionDelay),
          animated: strokes.some(
            (node) => getComputedStyle(node).animationName !== "none",
          ),
        };
      });
      assert.equal(result.label, label);
      assert.equal(result.animated, !reduced);
      assert.deepEqual(result.icon, ["0s", reduced ? "0s" : delay]);
      assert.deepEqual(
        result.roll,
        Array.from(label, (_, i) => (reduced ? 0 : (i * 18) / 1000) + "s"),
      );
    }
    await button.focus();
    await page.keyboard.press("Tab");
    assert.equal(
      await page.evaluate(() =>
        document.activeElement?.getAttribute("aria-label"),
      ),
      "Index",
    );
    await page.keyboard.press("Tab");
    await page.waitForTimeout(800);
    assert.deepEqual(
      await cv.evaluate((el) => {
        const dy = (node) =>
          new DOMMatrix(getComputedStyle(node).transform).m42;
        return [
          el.matches(":focus-visible"),
          el.querySelectorAll("[data-c]").length,
          dy(el.querySelector("[data-c]")),
          ...Array.from(el.querySelectorAll("svg"), dy),
        ];
      }),
      reduced ? [true, 11, 0, 0, -18] : [true, 11, 18, 18, 0],
    );
    const back = page.getByRole("button", { name: "Back to home" });
    const close = page.getByRole("button", { name: "Close menu", exact: true });
    const menu = page.locator("#menu");
    async function tucked(lift = 0) {
      const { width: w, height: h } = page.viewportSize();
      const edge = w < 900 ? 16 : 48;
      const box = await back.boundingBox();
      assert.ok(
        box &&
          Math.abs(box.x - edge) < 0.2 &&
          Math.abs(box.width - (w - 2 * edge)) < 0.2 &&
          Math.abs(box.y - (h * (w < 900 ? 0.84 : 0.8) - lift)) < 0.2,
        JSON.stringify(box),
      );
    }
    async function closed() {
      await page.waitForSelector("#menu[aria-hidden=true]", {
        state: "attached",
        timeout: 4000,
      });
      assert.ok(await button.evaluate((el) => el === document.activeElement));
      assert.equal(await page.evaluate(() => document.body.style.overflow), "");
    }
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Shift+Tab");
    await checkToggle(button, "Menu", "0.09s");
    await page.keyboard.press("Enter");
    await page.waitForTimeout(reduced ? 50 : 1800);
    await checkToggle(close, "Close", "0.1s");
    await tucked();
    const cards = menu.locator("a[data-active]");
    assert.equal(await cards.count(), 4);
    assert.equal(await cards.locator("svg.wv").count(), 4);
    const bounds = await cards.first().boundingBox();
    assert.ok(Math.abs(bounds.width / bounds.height - 5 / 7) < 0.005);
    assert.equal(
      await menu.evaluate((el) => getComputedStyle(el).backgroundColor),
      "rgb(217, 215, 210)",
    );
    assert.deepEqual(await audit(), []);
    assert.ok(await close.evaluate((el) => el === document.activeElement));
    await page.keyboard.press("Shift+Tab");
    assert.ok(await back.evaluate((el) => el === document.activeElement));
    if (!mobile) {
      await cards.nth(2).hover();
      await page.waitForTimeout(600);
      assert.equal(await cards.nth(2).getAttribute("data-active"), "true");
      const frames = () =>
        cards
          .locator("svg.wv")
          .evaluateAll((nodes) => nodes.map((n) => n.innerHTML));
      const firstFrames = await frames();
      await page.waitForTimeout(1000);
      const nextFrames = await frames();
      assert.deepEqual(
        firstFrames.map((html, i) => html !== nextFrames[i]),
        [false, false, true, false],
      );
      await page.mouse.move(700, 820);
      await page.waitForTimeout(650);
      await tucked(14);
      await page.mouse.move(100, 120);
      await page.waitForTimeout(650);
      await tucked();
      await page.setViewportSize({ width: 820, height: 780 });
      await page.waitForTimeout(150);
      await tucked();
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(150);
      await tucked();
    }
    await page.keyboard.press("Escape");
    await closed();
    await button.click();
    await page.waitForTimeout(450);
    if (!mobile)
      assert.equal(await cards.nth(2).getAttribute("data-active"), "true");
    await close.click();
    await closed();
    await page.evaluate(() => window.scrollTo(0, innerHeight * 7.6));
    await page.waitForSelector("[data-fixed=true] button");
    const before = await page.evaluate(() => scrollY);
    await button.click();
    await page.waitForTimeout(reduced ? 50 : 1800);
    await tucked();
    await back.click({ position: { x: 25, y: 40 } });
    await closed();
    assert.equal(await page.evaluate(() => scrollY), before);
    await page.waitForTimeout(200);
    const paused = await sweep.getAttribute("style");
    await page.waitForTimeout(300);
    assert.equal(await sweep.getAttribute("style"), paused);
    assert.equal(
      await page.locator("#guide, [aria-controls=guide]").count(),
      0,
    );
    console.log(width, "passed");
    await page.close();
  }
} finally {
  server.kill();
  await browser?.close();
}
