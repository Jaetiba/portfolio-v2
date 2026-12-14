import assert from "node:assert/strict";
export async function checkGallery(browser, base) {
  for (const mobile of [false, true]) {
    const page = await browser.newPage({
      viewport: mobile
        ? { width: 390, height: 812 }
        : { width: 1440, height: 900 },
      hasTouch: mobile,
      reducedMotion: mobile ? "reduce" : "no-preference",
    });
    page.setDefaultTimeout(5500);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const wait = (ms) => page.waitForTimeout(ms);
    const jump = async (path) => {
      await page.goto(base + path);
      await wait(650);
    };
    const door = page.locator("#hallway button[aria-expanded=true]");
    const plaque = page.locator("#plaque");
    await jump("/museum");
    await page.mouse.move(10, 20);
    const at = async (v) =>
      page.evaluate(async (value) => {
        scrollTo(0, (innerHeight * value) / 100);
        await new Promise((done) =>
          requestAnimationFrame(() =>
            requestAnimationFrame(() => requestAnimationFrame(done)),
          ),
        );
        const room = document.querySelector("[data-gate]").parentElement;
        return {
          shades: ["hall", "wall", "leaf", "room"].map((zone) =>
            Number(room.querySelector(`[data-shade="${zone}"]`).style.opacity),
          ),
          open: room.style.getPropertyValue("--swing"),
          seam: Number(room.style.getPropertyValue("--seam")),
          gate: getComputedStyle(room.querySelector("[data-gate]")).visibility,
          leaves: getComputedStyle(room.querySelector("[data-moving]"))
            .visibility,
          ink: !document.querySelector("#hallway canvas").hidden,
          z: new DOMMatrix(room.style.transform).m43,
          y: new DOMMatrix(room.style.transform).m42,
          transform: room.style.transform,
          hero: getComputedStyle(document.querySelector("#entrance")).display,
        };
      }, v);
    assert.equal((await at(55)).ink, true);
    const dark = await at(115);
    assert.equal(dark.hero, "none");
    if (mobile) {
      assert.equal(dark.gate, "hidden");
      assert.equal(dark.ink, false);
      assert.deepEqual(dark.shades, [0, 0, 0, 0]);
      assert.equal((await at(540)).transform, dark.transform);
    } else {
      assert.deepEqual(dark.shades, [1, 1, 0.85, 1]);
      assert.equal(dark.seam, 0);
      assert.deepEqual((await at(240)).shades, [0.18, 0.4, 0.34, 1]);
      const front = await at(470);
      assert.equal(front.ink, false);
      assert.equal(front.z, -2950);
      const halfway = await at(530);
      assert.equal(halfway.open, "48deg");
      assert.equal(halfway.seam, 0.5);
      const crossing = await at(590);
      assert.equal(crossing.z, -2450);
      const inside = await at(625);
      assert.equal(inside.gate, "hidden");
      assert.equal(inside.leaves, "hidden");
      assert.ok(
        front.z < halfway.z && halfway.z < crossing.z && crossing.z < inside.z,
      );
      assert.deepEqual(await at(530), halfway);
      assert.deepEqual(await at(115), dark);
      const rest = await at(830);
      assert.deepEqual(rest.shades, [0, 0, 0, 0]);
      assert.ok((await at(860)).z > rest.z);
      assert.equal((await at(884)).y, -110);
    }
    await at(760);
    await wait(1100);
    if (mobile) {
      assert.match(await door.getAttribute("aria-label"), /Retour/);
      await page.getByRole("button", { name: "Next doorway" }).tap();
      assert.match(await door.getAttribute("aria-label"), /Zenvyra/);
      await door.tap();
      assert.equal(new URL(page.url()).pathname, "/museum");
      await door.tap();
    } else {
      const looksie = page.getByRole("button", { name: /Wing 03, Looksie/ });
      await page.getByRole("button", { name: /Wing 02, Zenvyra/ }).hover();
      await looksie.hover();
      assert.equal(await door.count(), 0);
      await wait(1150);
      assert.match(await door.getAttribute("aria-label"), /Looksie/);
      await page.mouse.move(20, 220);
      await wait(450);
      assert.equal(await door.count(), 0);
      await wait(950);
      await page.keyboard.press("ArrowLeft");
      await wait(1100);
      assert.match(await door.getAttribute("aria-label"), /Zenvyra/);
      await plaque.getByRole("link").press("Enter");
      await wait(300);
      assert.equal(await page.locator("[data-walking=true]").count(), 1);
      assert.equal(await plaque.isVisible(), false);
      assert.equal(new URL(page.url()).pathname, "/museum");
    }
    await page.waitForURL("**/wings/zenvyra");
    await wait(400);
    assert.equal(await page.locator("#guide").count(), 1);
    await page.keyboard.press("ArrowRight");
    await wait(950);
    assert.equal(
      await page.locator("[aria-current=step]").textContent(),
      "Problem",
    );
    await page.keyboard.press("Escape");
    await page.waitForURL((url) => url.pathname === "/museum");
    await door.waitFor();
    assert.match(await door.getAttribute("aria-label"), /Zenvyra/);
    await jump("/wings/teardowns");
    assert.equal(await page.locator("#guide").count(), 0);
    const carbon = page.locator('[data-app="carbon"]');
    if (mobile) {
      await carbon.tap();
      await page.getByRole("link", { name: "Open the teardown" }).click();
    } else await carbon.click();
    await page.waitForURL("**/wings/teardowns/carbon");
    await wait(400);
    await page.getByRole("button", { name: "Decisions" }).first().click();
    await wait(1200);
    const range = page.getByRole("slider", { name: "Before and after" });
    await range.focus();
    await page.keyboard.press("ArrowRight");
    assert.equal(await range.inputValue(), "51");
    await page.keyboard.press("Escape");
    await page.waitForURL((url) => url.pathname === "/wings/teardowns");
    await page.waitForSelector('button[data-app="carbon"]:focus');
    await page.keyboard.press("Escape");
    await page.waitForURL((url) => url.pathname === "/museum");
    await door.waitFor();
    assert.match(await door.getAttribute("aria-label"), /Teardowns/);
    assert.deepEqual(errors, []);
    await page.close();
    console.log(mobile ? "Mobile gallery passed" : "Desktop gallery passed");
  }
}
