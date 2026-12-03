import { expect, test } from '@playwright/test';
import defaults from '../indholdsguide.json';

test('published content updates every section, responsive images, and contact destinations', async ({
  page,
  isMobile,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const content = structuredClone(defaults);
  content.section_1.overskrift = 'Find din styrke.';
  content.section_1.billede = '/assets/kamilla-bodybuilding-portrait.jpg';
  content.section_1.billede_mobil = '/assets/kamilla-bodybuilding-pose.jpg';
  content.section_2.tekst[0] = 'Vi finder dine næste skridt sammen.';
  content.section_3.klienter[0].navn = 'Nanna';
  content.section_3.klienter[0].tekst = 'Jeg mærker en forskel i min hverdag.';
  content.section_4.ydelser[0].titel = 'Træning med retning';
  content.section_5.forloeb[0].punkter[0] = 'En plan tilpasset din hverdag';
  content.section_6.spoergsmaal[0].spoergsmaal = 'Hvordan kommer jeg i gang?';
  content.section_6.spoergsmaal[0].svar[0] = 'Vi starter med en samtale om dine mål.';
  content.section_7.navn = 'Kamilla Test';
  content.section_7.telefon = '+45 12 34 56 78';
  content.section_7.email = 'hej@example.com';
  content.section_7.instagram = '@kamilla_test';
  await page.route('**/indholdsguide.json', (route) => route.fulfill({ json: content }));

  await page.goto('/');
  await expect(page.locator('h1')).toContainText(content.section_1.overskrift);
  const image = page.locator('#hero picture img');
  const imagePath = isMobile ? content.section_1.billede_mobil : content.section_1.billede;
  await expect(image).toHaveJSProperty('currentSrc', new URL(imagePath, page.url()).href);
  await expect
    .poll(() => image.evaluate((element) => (element as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);
  await expect(page.locator('#moed-kamilla .biography > .content-copy').first()).toHaveText(
    content.section_2.tekst[0],
  );
  const review = page.locator('#klienter .story-quote-panel.is-active');
  await expect(review.locator('blockquote')).toContainText(content.section_3.klienter[0].tekst);
  await expect(review.locator('figcaption')).toContainText(content.section_3.klienter[0].navn);
  await expect(page.locator('#service-track .service-card h3').first()).toHaveText(
    content.section_4.ydelser[0].titel,
  );
  await expect(page.locator('#klient-forloeb li').first()).toHaveText(
    content.section_5.forloeb[0].punkter[0],
  );
  const question = page.locator('#spoergsmaal details').first();
  await expect(question.locator('summary')).toHaveText(
    content.section_6.spoergsmaal[0].spoergsmaal,
  );
  await question.locator('summary').click();
  await expect(question.locator('.accordion__answer')).toBeVisible();
  await expect(question.locator('.accordion__answer')).toHaveText(
    content.section_6.spoergsmaal[0].svar[0],
  );
  const footer = page.locator('footer');
  await expect(footer.locator('h2')).toHaveText(content.section_7.navn);
  await expect(footer.locator('a[href^="tel:"]')).toHaveAttribute('href', 'tel:+4512345678');
  await expect(footer.locator('a[href^="mailto:"]')).toHaveAttribute(
    'href',
    'mailto:hej@example.com',
  );
  await expect(
    footer.getByRole('link', { name: 'Instagram: @kamilla_test', exact: true }),
  ).toHaveAttribute('href', 'https://www.instagram.com/kamilla_test/');

  content.section_1.overskrift = 'Nye mål.';
  await page.reload();
  await expect(page.locator('h1')).toContainText('Nye mål.');
  expect(errors).toEqual([]);
});

test('replacing image files preserves every image frame size', async ({ page }) => {
  const content = structuredClone(defaults);
  await page.route('**/indholdsguide.json', (route) => route.fulfill({ json: content }));
  const measureImages = async () => {
    await page.evaluate(() => document.fonts.ready);
    await page.locator('img').evaluateAll((images) => {
      for (const image of images) image.loading = 'eager';
    });
    await expect
      .poll(() =>
        page
          .locator('img')
          .evaluateAll((images) =>
            images.every((image) => image.complete && image.naturalWidth > 0),
          ),
      )
      .toBe(true);
    return page.locator('img').evaluateAll((images) =>
      images.map((image) => {
        const { width, height } = image.getBoundingClientRect();
        return { source: image.currentSrc, width, height };
      }),
    );
  };

  await page.goto('/');
  await expect(page.locator('h1')).toBeVisible();
  const originalImages = await measureImages();
  expect(originalImages.length).toBeGreaterThan(0);
  const replacement = '/assets/kamilla-bodybuilding-portrait.jpg';
  const replaceImages = (value: unknown): void => {
    if (!value || typeof value !== 'object') return;
    const entries = value as Record<string, unknown>;
    for (const [key, item] of Object.entries(entries)) {
      if (typeof item === 'string' && item.startsWith('/assets/')) entries[key] = replacement;
      else replaceImages(item);
    }
  };
  replaceImages(content);
  await page.reload();
  await expect(page.locator('h1')).toBeVisible();
  const updatedImages = await measureImages();
  expect(updatedImages).toHaveLength(originalImages.length);
  for (const [index, image] of updatedImages.entries()) {
    expect(image.source).toBe(new URL(replacement, page.url()).href);
    expect(image.width, `Image ${index + 1} width`).toBeCloseTo(originalImages[index].width, 1);
    expect(image.height, `Image ${index + 1} height`).toBeCloseTo(originalImages[index].height, 1);
  }
});

for (const failure of [
  { name: 'unavailable', status: 503, body: '' },
  { name: 'invalid JSON', status: 200, body: '{' },
  {
    name: 'incomplete',
    status: 200,
    body: JSON.stringify({
      section_1: { ...defaults.section_1, overskrift: 'This incomplete edit must not appear.' },
    }),
  },
  {
    name: 'using an outdated answer structure',
    status: 200,
    body: JSON.stringify({
      ...defaults,
      section_1: { ...defaults.section_1, overskrift: 'This outdated edit must not appear.' },
      section_6: {
        ...defaults.section_6,
        spoergsmaal: defaults.section_6.spoergsmaal.map((question, index) =>
          index === 3 ? { ...question, svar: question.svar.slice(0, -1) } : question,
        ),
      },
    }),
  },
]) {
  test(`bundled content remains usable when the published file is ${failure.name}`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.route('**/indholdsguide.json', (route) =>
      route.fulfill({
        status: failure.status,
        contentType: 'application/json',
        body: failure.body,
      }),
    );
    await page.goto('/');
    await expect(page.locator('h1')).toContainText(defaults.section_1.overskrift);
    await expect(page.locator('#klienter .story-quote-panel.is-active figcaption')).toContainText(
      defaults.section_3.klienter[0].navn,
    );
    const question = page.locator('#spoergsmaal details').first();
    await question.locator('summary').click();
    await expect(question.locator('.accordion__answer')).toBeVisible();
    await expect(question.locator('.accordion__answer')).toHaveText(
      defaults.section_6.spoergsmaal[0].svar.join(' '),
    );
    await expect(page.locator('footer h2')).toHaveText(defaults.section_7.navn);
    expect(errors).toEqual([]);
  });
}
