import { expect, test } from '@playwright/test';
import defaults from '../indholdsguide.json';

test('published article text keeps paragraphs, renders formatting, and updates on reload', async ({
  page,
}) => {
  const content = structuredClone(defaults);
  const service = content.section_4.ydelser[0];
  const paragraphs = [
    'En længere indledning, som kun skal vises i artiklen.',
    'Et nyt afsnit med danske tegn: æ, ø og å.\nOg et linjeskift.',
    '<strong>Dette vises med fed skrift.</strong>',
  ];
  service.artikeltekst = paragraphs.join('\r\n\r\n');
  content.section_4.laes_artikel = 'Læs hele teksten';
  content.section_4.luk_artikel = 'Tilbage til ydelser';
  await page.route('**/indholdsguide.json', (route) => route.fulfill({ json: content }));
  await page.goto('/');

  const card = page.locator('.service-card').first();
  await expect(card.locator('.service-copy > .content-copy')).toHaveText(service.tekst);
  await expect(card).not.toContainText(paragraphs[0]);
  const trigger = card.getByRole('button', { name: `Læs hele teksten: ${service.titel}` });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: service.titel, exact: true });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('.article-dialog__text p')).toHaveCount(3);
  await expect(dialog.locator('.article-dialog__text p').first()).toHaveText(paragraphs[0]);
  await expect(dialog.locator('.article-dialog__text p').nth(1)).toContainText(
    'Et nyt afsnit med danske tegn: æ, ø og å.',
  );
  await expect(dialog.locator('.article-dialog__text p').nth(1)).toContainText('Og et linjeskift.');
  await expect(dialog.locator('.article-dialog__text p').nth(1).locator('br')).toHaveCount(1);
  await expect(dialog.locator('.article-dialog__text strong')).toHaveText(
    'Dette vises med fed skrift.',
  );
  await dialog.getByRole('button', { name: 'Tilbage til ydelser', exact: true }).click();
  await expect(dialog).not.toBeVisible();

  service.artikeltekst = 'En ny artikel efter genindlæsning.\n\nEt ekstra afsnit.';
  await page.reload();
  await trigger.click();
  await expect(dialog.locator('.article-dialog__text p')).toHaveText([
    'En ny artikel efter genindlæsning.',
    'Et ekstra afsnit.',
  ]);
});

test('the whole card opens the matching article, including the last carousel card', async ({
  page,
}) => {
  const content = structuredClone(defaults);
  for (const [index, service] of content.section_4.ydelser.entries()) {
    service.artikeltekst = `Artikel ${index + 1}: ${service.titel}`;
  }
  await page.route('**/indholdsguide.json', (route) => route.fulfill({ json: content }));
  await page.goto('/');

  for (const [index, service] of content.section_4.ydelser.entries()) {
    const card = page.locator('.service-card').nth(index);
    // Click the photograph, away from the visible article button.
    await card.click({ position: { x: 24, y: 24 } });
    const dialog = page.getByRole('dialog', { name: service.titel, exact: true });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('heading', { name: service.titel, exact: true })).toBeVisible();
    await expect(dialog.locator('.article-dialog__text')).toHaveText(service.artikeltekst);
    const image = dialog.locator('.article-dialog__image');
    await expect(image).toHaveAttribute('src', service.billede);
    await expect(image).toHaveCSS(
      'object-position',
      await card.locator('img').evaluate((element) => getComputedStyle(element).objectPosition),
    );
    await expect
      .poll(() =>
        image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0),
      )
      .toBe(true);
    await dialog.getByRole('button', { name: content.section_4.luk_artikel, exact: true }).click();
    await expect(dialog).not.toBeVisible();
    await expect(card.getByRole('button')).toBeFocused();
  }
});

test('article text wraps beside and below its image, stacking on mobile without overflow', async ({
  page,
}) => {
  const content = structuredClone(defaults);
  content.section_4.ydelser[0].artikeltekst = Array.from(
    { length: 20 },
    () => 'En længere artikel med naturlig ombrydning og plads til at læse hele teksten.',
  ).join(' ');
  await page.route('**/indholdsguide.json', (route) => route.fulfill({ json: content }));

  for (const width of [320, 390, 600, 820, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    await page.locator('.service-card').first().getByRole('button').click();
    const dialog = page.getByRole('dialog');
    const image = dialog.locator('.article-dialog__image');
    await expect(image).toBeVisible();
    await expect
      .poll(() =>
        image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0),
      )
      .toBe(true);
    await page.evaluate(() => document.fonts.ready);

    const imageBox = await image.boundingBox();
    expect(imageBox).not.toBeNull();
    const lines = await dialog.locator('.article-dialog__text p').evaluate((paragraph) => {
      const range = document.createRange();
      range.selectNodeContents(paragraph);
      return [...range.getClientRects()]
        .filter((rect) => rect.width > 0 && rect.height > 0)
        .map((rect) => ({ left: rect.left, top: rect.top, width: rect.width }));
    });
    expect(lines.length).toBeGreaterThan(1);
    const imageBottom = imageBox!.y + imageBox!.height;

    if (width <= 600) {
      expect(lines[0].top).toBeGreaterThanOrEqual(imageBottom);
      expect(Math.abs(lines[0].left - imageBox!.x)).toBeLessThanOrEqual(1);
    } else {
      expect(lines[0].top).toBeLessThan(imageBottom);
      expect(lines[0].left).toBeGreaterThan(imageBox!.x + imageBox!.width);
      const lineBelowImage = lines.find(
        (line) => line.top >= imageBottom && Math.abs(line.left - imageBox!.x) <= 1,
      );
      expect(lineBelowImage, `Text should continue below the image at ${width}px`).toBeDefined();
      expect(lineBelowImage!.width).toBeGreaterThan(lines[0].width);
    }

    expect(
      await dialog
        .locator('.article-dialog__body')
        .evaluate((element) => element.scrollWidth - element.clientWidth),
    ).toBeLessThanOrEqual(1);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(1);
    await dialog.getByRole('button', { name: content.section_4.luk_artikel, exact: true }).click();
  }
});

test('article dialogs support keyboard, focus return, backdrop dismissal, and scroll restoration', async ({
  page,
}) => {
  await page.goto('/');
  const trigger = page.locator('.service-card').first().getByRole('button');
  await trigger.focus();
  const originalOverflow = await page.evaluate(
    () => getComputedStyle(document.documentElement).overflow,
  );
  await trigger.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect
    .poll(() => dialog.evaluate((element) => element.contains(document.activeElement)))
    .toBe(true);
  await page.keyboard.press('Tab');
  await expect
    .poll(() => dialog.evaluate((element) => element.contains(document.activeElement)))
    .toBe(true);
  await page.keyboard.press('Shift+Tab');
  await expect
    .poll(() => dialog.evaluate((element) => element.contains(document.activeElement)))
    .toBe(true);
  await expect(page.locator('html')).toHaveCSS('overflow', 'hidden');
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await expect(page.locator('html')).toHaveCSS('overflow', originalOverflow);

  await trigger.press('Space');
  await expect(dialog).toBeVisible();
  await dialog.locator('.article-dialog__text').click();
  await expect(dialog).toBeVisible();
  // The dialog has viewport margins, so this is always on its backdrop.
  await page.mouse.click(2, 2);
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await expect(page.locator('html')).toHaveCSS('overflow', originalOverflow);
});

test('empty article text falls back to the card description', async ({ page }) => {
  const content = structuredClone(defaults);
  content.section_4.ydelser[0].artikeltekst = ' \n\t ';
  await page.route('**/indholdsguide.json', (route) => route.fulfill({ json: content }));
  await page.goto('/');
  await page.locator('.service-card').first().getByRole('button').click();
  await expect(page.getByRole('dialog').locator('.article-dialog__text')).toHaveText(
    content.section_4.ydelser[0].tekst,
  );
});

test('long articles remain readable and closable at narrow mobile, tablet, and desktop widths', async ({
  page,
}) => {
  const content = structuredClone(defaults);
  const paragraphs = Array.from(
    { length: 60 },
    (_, index) =>
      `Afsnit ${index + 1}. En længere artikel med plads til mange afsnit og naturlig ombrydning.`,
  );
  paragraphs[30] += ` ${'SammenhængendeTekst'.repeat(30)}`;
  content.section_4.ydelser[0].artikeltekst = paragraphs.join('\n\n');
  await page.route('**/indholdsguide.json', (route) => route.fulfill({ json: content }));

  for (const width of [320, 820, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    await page.locator('.service-card').first().getByRole('button').click();
    const dialog = page.getByRole('dialog');
    const body = dialog.locator('.article-dialog__body');
    const close = dialog.getByRole('button', { name: content.section_4.luk_artikel, exact: true });
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('.article-dialog__text p')).toHaveCount(paragraphs.length);
    const box = await dialog.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    expect(box!.y).toBeGreaterThanOrEqual(0);
    expect(box!.y + box!.height).toBeLessThanOrEqual(800);
    expect(
      await body.evaluate((element) => element.scrollWidth - element.clientWidth),
    ).toBeLessThanOrEqual(1);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(1);

    const lastParagraph = dialog.locator('.article-dialog__text p').last();
    await lastParagraph.scrollIntoViewIfNeeded();
    await expect(lastParagraph).toBeInViewport();
    await expect.poll(() => body.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
    await expect(close).toBeInViewport();
    await close.click();
    await expect(dialog).not.toBeVisible();

    await page.locator('.service-card').first().getByRole('button').click();
    await expect(body).toHaveJSProperty('scrollTop', 0);
    await expect(dialog.locator('.article-dialog__text p').first()).toBeInViewport();
    await close.click();
  }
});
