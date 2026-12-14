import assert from "node:assert/strict";

export async function checkIndex(browser, base) {
  const page = await browser.newPage({
    viewport: { width: 1366, height: 768 },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(6000);
  const scripts = [];
  const capture = (response) => {
    if (response.request().resourceType() === "script")
      scripts.push(response.text());
  };
  page.on("response", capture);
  await page.goto(base);
  const links = page.locator("main a");
  const rows = page.locator('a[href^="/work/"]');
  const paths = await rows.evaluateAll((els) =>
    els.map((el) => el.getAttribute("href")),
  );
  assert.equal(paths.length, 6);
  assert.ok(
    await rows
      .nth(2)
      .evaluate((el) => el.getBoundingClientRect().bottom <= innerHeight),
  );
  for (let i = 0; i < (await links.count()); i++) {
    await page.keyboard.press("Tab");
    assert.ok(
      await links
        .nth(i)
        .evaluate(
          (el) =>
            document.activeElement === el &&
            getComputedStyle(el).outlineStyle === "solid",
        ),
    );
  }
  await page.setViewportSize({ width: 390, height: 812 });
  await page.evaluate(() => scrollTo(0, 0));
  assert.ok(
    await rows
      .first()
      .evaluate((el) => el.getBoundingClientRect().bottom <= innerHeight),
  );
  await page.waitForTimeout(250);
  page.off("response", capture);
  assert.ok(scripts.length);
  for (const source of await Promise.all(scripts))
    assert.ok(
      !/gsap|#hallway|doorway|revealRoom|--hero-y/i.test(source),
      "Museum code loaded on index",
    );
  for (const path of paths) {
    await page.goto(base + path);
    const title = await page.locator("h1").innerText();
    assert.equal(await page.title(), title + ", Nifemi Adetiba");
    assert.equal(await page.locator("article h2").count(), 6);
    const wing = path.replace("/work/", "/wings/");
    assert.equal(
      await page
        .getByRole("link", { name: "View this in the museum" })
        .getAttribute("href"),
      wing,
    );
    const body = await page.locator("article section p").allTextContents();
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.goto(base + wing);
    assert.deepEqual(
      await page.locator("section:not(:first-child) p").allTextContents(),
      body,
    );
  }
  await page.goto(base + "/museum");
  await page.getByRole("link", { name: "Index", exact: true }).click();
  await page.waitForURL(base + "/");
  await page.close();
  console.log("Index, keyboard order, scripts and six reading pages passed");
}
