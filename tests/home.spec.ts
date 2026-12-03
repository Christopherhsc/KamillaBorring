import { expect, test } from '@playwright/test';
import content from '../indholdsguide.json';

test('loads corrected content without runtime errors or horizontal overflow', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText(
    content.section_1.overskrift + content.section_1.fremhaevet,
  );
  await expect(page).toHaveTitle('Borring Coaching – Building Dreams');
  await expect(page.locator('#about-title')).toContainText('Kamilla');
  await expect(page.locator('#klienter')).toContainText('Agnes');
  await expect(page.locator('#hero picture img')).toBeVisible();
  await expect(page.locator('#kostvejledning')).toHaveCount(0);
  if (page.viewportSize()!.width <= 760) {
    await expect(page.locator('#forloeb')).toBeHidden();
  } else {
    await expect(page.locator('#forloeb')).toBeVisible();
  }
  const sections = page.locator('main section[id]:visible');
  for (const section of await sections.all()) {
    await section.scrollIntoViewIfNeeded();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
  }
  await expect
    .poll(() =>
      page
        .locator('img')
        .evaluateAll((images) =>
          images
            .filter((image) => !image.complete || image.naturalWidth === 0)
            .map((image) => image.currentSrc || image.src),
        ),
    )
    .toEqual([]);
  expect(errors).toEqual([]);
});

test('navigation reaches sections and mobile menu supports Escape', async ({ page, isMobile }) => {
  await page.goto('/');
  if (isMobile) {
    const toggle = page.locator('.menu-toggle');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toBeFocused();
    await toggle.click();
  }
  await page.locator('header nav').getByRole('link', { name: 'Om Mig' }).click();
  await expect(page).toHaveURL(/#moed-kamilla$/);
  await expect(page.locator('#moed-kamilla')).toBeInViewport();
  if (isMobile)
    await expect(page.getByRole('button', { name: /Menu/ })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
});

test('direct FAQ links open and repeated links reopen a closed answer', async ({ page }) => {
  await page.goto('/#tilskud');
  const answer = page.locator('details#tilskud');
  await expect(answer).toHaveAttribute('open', '');
  await answer.locator('summary').click();
  await expect(answer).not.toHaveAttribute('open');
  await page.getByRole('link', { name: 'Undersøg din dækning' }).click();
  await expect(answer).toHaveAttribute('open', '');
});

test('programme links reach the contact form on mobile and programme booking on desktop', async ({
  page,
}) => {
  const bookingUrl = 'https://borringcoaching.planway.com';
  await page.route(`${bookingUrl}/**`, (route) =>
    route.fulfill({ contentType: 'text/html', body: '<h1>Booking destination</h1>' }),
  );
  for (let index = 0; index < 2; index++) {
    await page.goto('/');
    const heroLink = page.locator('.hero__programs .program-card').nth(index);
    if (page.viewportSize()!.width <= 760) {
      await expect(page.locator('#forloeb')).toBeHidden();
      await expect(heroLink).toHaveAttribute('href', '#kontaktformular');
      await heroLink.click();
      await expect(page).toHaveURL(/#kontaktformular$/);
      await expect(page.locator('#kontaktformular')).toBeInViewport();
      continue;
    }
    const target = ['#klient-forloeb', '#atlet-forloeb'][index];
    await expect(heroLink).toHaveAttribute('href', target);
    await heroLink.click();
    await expect(page).toHaveURL(new RegExp(`${target}$`));
    await expect(page.locator(target)).toBeInViewport();
    const programmeLinks = page
      .locator('#forloeb')
      .getByRole('link', { name: 'Lad os tage en snak' });
    await expect(programmeLinks).toHaveCount(2);
    const link = programmeLinks.nth(index);
    await expect(link).toHaveAttribute('href', bookingUrl);
    await link.click();
    await expect(page).toHaveURL(`${bookingUrl}/`);
    await expect(page.getByRole('heading', { name: 'Booking destination' })).toBeVisible();
  }
});

test('hero, footer, and mobile navigation contact links reach the contact form', async ({
  page,
  isMobile,
}) => {
  for (const [selector, label] of [
    ['.hero__contact', content.section_1.menu.kontakt],
    ['.footer__booking-link', content.section_7.booking_tekst],
  ]) {
    await page.goto('/');
    const contactLink = page.locator(selector);
    await expect(contactLink).toHaveText(label);
    await expect(contactLink).toHaveAttribute('href', '/#kontaktformular');
    await contactLink.click();
    await expect(page).toHaveURL(/#kontaktformular$/);
    await expect(page.locator('#kontaktformular')).toBeInViewport();
    await expect(page.getByRole('heading', { name: 'Kontaktformular', exact: true })).toBeVisible();
  }
  await expect(page.locator('.toolbar__contact')).toHaveCount(0);
  await expect(page.locator('.footer__booking img')).toHaveCount(0);
  await expect(page.getByText('QR-kode kommer snart', { exact: true })).toHaveCount(0);
  await expect(page.getByText('Booking kommer snart.', { exact: true })).toHaveCount(0);

  if (isMobile) {
    await page.goto('/');
    await page.getByRole('button', { name: 'Menu', exact: true }).click();
    const mobileContact = page.locator('.navigation__mobile-contact');
    await expect(mobileContact).toHaveAttribute('href', '/#kontaktformular');
    await mobileContact.click();
    await expect(page).toHaveURL(/#kontaktformular$/);
    await expect(page.locator('#kontaktformular')).toBeInViewport();
    await expect(page.getByRole('heading', { name: 'Kontaktformular', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Menu', exact: true })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  }
});

test('Agnes’s review and rating remain visible and more client stories link to Trustpilot', async ({
  page,
  context,
}) => {
  const reviewsUrl = 'https://www.trustpilot.com/review/borringcoaching.dk';
  await context.route(reviewsUrl, (route) =>
    route.fulfill({ contentType: 'text/html', body: '<h1>Trustpilot destination</h1>' }),
  );
  await page.goto('/#klienter');
  const section = page.locator('#klienter');
  const activePanel = section.locator('.story-quote-panel.is-active');
  const quote = activePanel.locator('.client-quote blockquote');
  await expect(quote).toContainText('Jeg har haft et 4 måneders forløb');
  await expect(
    activePanel.getByRole('img', { name: '5 ud af 5 stjerner', exact: true }),
  ).toBeVisible();

  await expect(section.locator('.client-gallery-controls')).toHaveCount(0);
  await expect(
    section.getByRole('button', { name: 'Vis billede af Katrine', exact: true }),
  ).toHaveCount(0);
  await expect(
    section.getByRole('button', { name: 'Vis billede af Karoline', exact: true }),
  ).toHaveCount(0);
  await expect(activePanel.locator('.client-quote figcaption')).toContainText('Agnes');

  const reviewsLink = section.getByRole('link', {
    name: content.section_3.knap,
    exact: true,
  });
  await expect(reviewsLink).toHaveAttribute('href', reviewsUrl);
  await expect(reviewsLink).toHaveAttribute('target', '_blank');
  await expect(reviewsLink).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(section.locator('#reviews-notice')).toHaveCount(0);
  const logo = reviewsLink.getByRole('img', { name: content.section_3.knap, exact: true });
  const caption = section.locator('#trustpilot-caption');
  await expect(reviewsLink).toHaveText('');
  await expect(reviewsLink).toHaveAttribute('aria-describedby', 'trustpilot-caption');
  await expect(caption).toHaveText(content.section_3.trustpilot_tekst);
  await expect(logo).toHaveAttribute('src', content.section_3.trustpilot_logo);
  await expect
    .poll(() => logo.evaluate((image) => (image as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);

  for (const width of [320, 390, 760, 761, 820, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => document.fonts.ready);
    await reviewsLink.scrollIntoViewIfNeeded();
    await expect(reviewsLink).toBeVisible();
    await expect(caption).toBeVisible();
    await expect(logo).toBeVisible();
    const bounds = await reviewsLink.boundingBox();
    // Keep the measured button and logo dimensions from before the caption was added.
    expect(bounds!.width).toBeCloseTo(272, 1);
    expect(bounds!.height).toBeCloseTo(70, 1);
    const logoBounds = await logo.boundingBox();
    const captionBounds = await caption.boundingBox();
    expect(logoBounds!.width).toBeCloseTo(144, 1);
    expect(logoBounds!.height).toBeCloseTo(36, 1);
    expect(captionBounds!.y + captionBounds!.height).toBeLessThanOrEqual(bounds!.y);
    const container = await section.locator('.reviews-action').boundingBox();
    if (width <= 760) {
      expect(Math.abs(bounds!.x + bounds!.width / 2 - width / 2)).toBeLessThan(1);
      expect(Math.abs(captionBounds!.x + captionBounds!.width / 2 - width / 2)).toBeLessThan(1);
    } else {
      const copyBounds = await section.locator('.story-copy').boundingBox();
      expect(Math.abs(bounds!.x - copyBounds!.x)).toBeLessThan(1);
    }
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
    expect(bounds!.width).toBeLessThanOrEqual(container!.width + 1);
    expect(
      await reviewsLink.evaluate((element) => element.scrollWidth - element.clientWidth),
    ).toBeLessThanOrEqual(1);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    ).toBeLessThanOrEqual(1);
    await reviewsLink.focus();
    await expect(reviewsLink).toBeFocused();
  }

  const originalUrl = page.url();
  const newTab = page.waitForEvent('popup');
  await reviewsLink.press('Enter');
  const reviewsPage = await newTab;
  await expect(reviewsPage).toHaveURL(reviewsUrl);
  await expect(reviewsPage.getByRole('heading', { name: 'Trustpilot destination' })).toBeVisible();
  expect(await reviewsPage.evaluate(() => window.opener)).toBeNull();
  await expect(page).toHaveURL(originalUrl);
  await reviewsPage.close();
});

test('testimonial chapters switch video and quote and resume the selected chapter in view', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const section = page.locator('#klienter');
  const media = section.locator('.story-media');
  const video = section.locator('#client-training-video');
  const navigation = section.locator('.story-navigation');
  const agnes = navigation.getByRole('button', { name: 'Vis afsnit 1: Agnes', exact: true });
  const example = navigation.getByRole('button', { name: 'Vis afsnit 2: Eksempel', exact: true });
  const counter = section.locator('.story-counter');
  const activePanel = section.locator('.story-quote-panel.is-active');
  const quote = activePanel.locator('.client-quote blockquote');
  await expect(quote).toContainText('Jeg har haft et 4 måneders forløb');
  const agnesQuote = await quote.innerText();
  await expect(video).toHaveJSProperty('currentSrc', '');
  await expect(video).toHaveJSProperty('paused', true);
  await expect(video).toHaveJSProperty('controls', false);
  await expect(navigation.getByRole('button')).toHaveCount(2);
  await expect(
    section.getByRole('button', { name: /^(Sæt video på pause|Afspil video)$/ }),
  ).toHaveCount(0);
  await expect(agnes).toHaveAttribute('aria-current', 'true');
  await expect(example).toHaveAttribute('aria-current', 'false');
  await expect(counter).toHaveText('01 / 02');

  await media.evaluate((element) =>
    element.scrollIntoView({ block: 'center', behavior: 'instant' }),
  );
  const variant = isMobile ? 'portrait' : 'wide';
  const agnesSource = new URL(`/assets/agnes-training-${variant}.mp4`, page.url()).href;
  const exampleSource = new URL(`/assets/client-two-training-${variant}.mp4`, page.url()).href;
  await expect(video).toHaveJSProperty('currentSrc', agnesSource);
  await expect(video).toHaveJSProperty('muted', true);
  await expect(video).toHaveJSProperty('loop', true);
  await expect(video).toHaveJSProperty('paused', false);
  const firstTime = await video.evaluate((element) => (element as HTMLVideoElement).currentTime);
  await expect
    .poll(() => video.evaluate((element) => (element as HTMLVideoElement).currentTime))
    .toBeGreaterThan(firstTime + 0.05);

  await example.click();
  await expect(video).toHaveJSProperty('currentSrc', exampleSource);
  await expect(video).toHaveJSProperty('paused', false);
  await expect(example).toHaveAttribute('aria-current', 'true');
  await expect(agnes).toHaveAttribute('aria-current', 'false');
  await expect(counter).toHaveText('02 / 02');
  await expect(activePanel.locator('.client-quote figcaption')).toContainText('Sofie');
  await expect(activePanel.getByText('Foreløbigt eksempel', { exact: true })).toHaveCount(0);
  await expect(quote).not.toHaveText(agnesQuote);
  const exampleTime = await video.evaluate((element) => (element as HTMLVideoElement).currentTime);
  await expect
    .poll(() => video.evaluate((element) => (element as HTMLVideoElement).currentTime))
    .toBeGreaterThan(exampleTime + 0.05);

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(media).not.toBeInViewport();
  await expect(video).toHaveJSProperty('paused', true);
  await media.evaluate((element) =>
    element.scrollIntoView({ block: 'center', behavior: 'instant' }),
  );
  await expect(video).toHaveJSProperty('paused', false);
  await expect(video).toHaveJSProperty('currentSrc', exampleSource);
  await expect(example).toHaveAttribute('aria-current', 'true');
  await expect(counter).toHaveText('02 / 02');
  await expect(activePanel.locator('.client-quote figcaption')).toContainText('Sofie');

  await agnes.click();
  await expect(video).toHaveJSProperty('currentSrc', agnesSource);
  await expect(video).toHaveJSProperty('paused', false);
  await expect(agnes).toHaveAttribute('aria-current', 'true');
  await expect(example).toHaveAttribute('aria-current', 'false');
  await expect(counter).toHaveText('01 / 02');
  await expect(quote).toHaveText(agnesQuote);
  await expect(activePanel.locator('.client-quote figcaption')).toContainText('Agnes');
});

test('testimonial videos crossfade without layout shifts and rapid chapter changes stay consistent', async ({
  page,
  isMobile,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const section = page.locator('#klienter');
  const layers = section.locator('.story-media-layer');
  const video = section.locator('#client-training-video');
  const agnes = section.getByRole('button', { name: 'Vis afsnit 1: Agnes', exact: true });
  const example = section.getByRole('button', { name: 'Vis afsnit 2: Eksempel', exact: true });
  const variant = isMobile ? 'portrait' : 'wide';
  const agnesSource = new URL(`/assets/agnes-training-${variant}.mp4`, page.url()).href;
  const exampleSource = new URL(`/assets/client-two-training-${variant}.mp4`, page.url()).href;
  await section
    .locator('.story-media')
    .evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(layers).toHaveCount(2);
  await expect(video).toHaveJSProperty('currentSrc', agnesSource);
  await expect(video).toHaveJSProperty('paused', false);
  const outgoingVideo = (await video.elementHandle())!;
  const initialHeight = await section.evaluate((element) => element.getBoundingClientRect().height);
  const bothLayersAreFading = () =>
    layers.evaluateAll((elements) =>
      elements.every((element) => {
        const opacity = Number(getComputedStyle(element).opacity);
        return opacity > 0.02 && opacity < 0.98;
      }),
    );

  await example.click();
  await expect.poll(bothLayersAreFading, { intervals: [20, 30, 50], timeout: 8000 }).toBe(true);
  expect(await section.evaluate((element) => element.getBoundingClientRect().height)).toBeCloseTo(
    initialHeight,
    0,
  );
  await expect(video).toHaveJSProperty('currentSrc', exampleSource);
  await expect
    .poll(() =>
      outgoingVideo.evaluate(
        (element) => getComputedStyle(element.closest('.story-media-layer')!).opacity,
      ),
    )
    .toBe('0');
  await expect
    .poll(() => outgoingVideo.evaluate((element) => (element as HTMLVideoElement).paused))
    .toBe(true);

  // Reverse direction during the next crossfade, before that transition finishes.
  await agnes.dispatchEvent('click');
  await expect(video).toHaveJSProperty('currentSrc', agnesSource);
  await expect.poll(bothLayersAreFading, { intervals: [20, 30, 50] }).toBe(true);
  await example.dispatchEvent('click');
  await expect(video).toHaveJSProperty('currentSrc', exampleSource);
  await expect(section.locator('.story-media-layer.is-active')).toHaveCSS('opacity', '1');
  await expect(section.locator('.story-media-layer:not(.is-active)')).toHaveCSS('opacity', '0');
  await expect(video).toHaveJSProperty('paused', false);
  await expect(example).toHaveAttribute('aria-current', 'true');
  await expect(agnes).toHaveAttribute('aria-current', 'false');
  await expect(section.locator('.story-counter')).toHaveText('02 / 02');
  const activePanel = section.locator('.story-quote-panel.is-active');
  await expect(activePanel).toHaveCSS('opacity', '1');
  await expect(activePanel.locator('.client-quote figcaption')).toContainText('Sofie');
  await expect(activePanel.getByText('Foreløbigt eksempel', { exact: true })).toHaveCount(0);
  expect(await section.evaluate((element) => element.getBoundingClientRect().height)).toBeCloseTo(
    initialHeight,
    0,
  );
  expect(errors).toEqual([]);
});

test('reduced motion waits for a chapter choice and pauses video outside the viewport', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const section = page.locator('#klienter');
  const activePanel = section.locator('.story-quote-panel.is-active');
  const media = section.locator('.story-media');
  const video = section.locator('#client-training-video');
  await expect(video).toHaveJSProperty('currentSrc', '');
  await expect(video).toHaveJSProperty('paused', true);
  await media.evaluate(async (element) => {
    element.scrollIntoView({ block: 'center', behavior: 'instant' });
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    );
  });
  await expect(video).toHaveJSProperty('paused', true);
  await expect(video).toHaveJSProperty('currentSrc', '');
  await section.getByRole('button', { name: 'Vis afsnit 2: Eksempel', exact: true }).click();
  const variant = isMobile ? 'portrait' : 'wide';
  const expectedSource = new URL(`/assets/client-two-training-${variant}.mp4`, page.url()).href;
  await expect(video).toHaveJSProperty('currentSrc', expectedSource);
  await expect(video).toHaveJSProperty('paused', false);
  await expect(video).toHaveJSProperty('muted', true);
  await expect(section.locator('.story-counter')).toHaveText('02 / 02');
  await expect(activePanel.locator('.client-quote figcaption')).toContainText('Sofie');
  await expect
    .poll(() => video.evaluate((element) => (element as HTMLVideoElement).currentTime))
    .toBeGreaterThan(0.05);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(media).not.toBeInViewport();
  await expect(video).toHaveJSProperty('paused', true);
});

test('services remain reachable by keyboard without previous and next controls', async ({
  page,
}) => {
  await page.goto('/');
  const track = page.locator('.service-track');
  const cards = track.locator('.service-card');
  await expect(page.getByRole('group', { name: 'Bladr mellem ydelser', exact: true })).toHaveCount(
    0,
  );
  await expect(page.getByRole('button', { name: 'Vis næste ydelse', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Vis forrige ydelse', exact: true })).toHaveCount(
    0,
  );
  await track.focus();
  await expect(track).toBeFocused();

  for (const [index, service] of content.section_4.ydelser.entries()) {
    const card = cards.nth(index);
    const trigger = card.getByRole('button', {
      name: `${content.section_4.laes_artikel}: ${service.titel}`,
      exact: true,
    });
    // Native tabbing brings each clipped card into view without carousel buttons.
    await page.keyboard.press('Tab');
    await expect(trigger).toBeFocused();
    await expect(card).toBeInViewport({ ratio: 0.5 });
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', { name: service.titel, exact: true });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('heading', { name: service.titel, exact: true })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
    // Escape closes the native dialog before its queued close handler restores focus.
    await expect(page.locator('#service-article-dialog .article-dialog__text')).toHaveCount(0);
    await expect(trigger).toBeFocused();
  }

  await expect.poll(() => track.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
  for (let index = content.section_4.ydelser.length - 2; index >= 0; index--) {
    await page.keyboard.press('Shift+Tab');
    await expect(cards.nth(index).getByRole('button')).toBeFocused();
  }
  await expect(cards.first()).toBeInViewport({ ratio: 0.5 });
  // Scroll snapping keeps the track's 4px inline inset.
  await expect.poll(() => track.evaluate((element) => element.scrollLeft)).toBeLessThan(8);
});

test('about photos reveal in sequence, reset after leaving, and replay on return', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const gallery = page.locator('#about-gallery');
  const photos = gallery.locator('.reveal-card');
  await expect(photos).toHaveCount(4);
  const opacities = () =>
    photos.evaluateAll((elements) =>
      elements.map((element) => Number(getComputedStyle(element).opacity)),
    );
  await expect.poll(async () => (await opacities()).every((opacity) => opacity === 0)).toBe(true);

  await gallery.evaluate((element) =>
    element.scrollIntoView({ block: 'center', behavior: 'instant' }),
  );
  const firstShownAt: Array<number | null> = [null, null, null, null];
  const startedAt = Date.now();
  await expect
    .poll(
      async () => {
        const values = await opacities();
        values.forEach((opacity, index) => {
          if (opacity > 0.05 && firstShownAt[index] === null)
            firstShownAt[index] = Date.now() - startedAt;
        });
        return values.every((opacity) => opacity >= 0.99);
      },
      { intervals: [30, 50, 100], timeout: 6000 },
    )
    .toBe(true);
  // Each photograph must visibly start later; a simultaneous reveal would fail.
  for (let index = 1; index < firstShownAt.length; index++) {
    expect(firstShownAt[index]! - firstShownAt[index - 1]!).toBeGreaterThan(200);
  }

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect.poll(async () => (await opacities()).every((opacity) => opacity === 0)).toBe(true);
  await gallery.evaluate((element) =>
    element.scrollIntoView({ block: 'center', behavior: 'instant' }),
  );
  await expect.poll(async () => (await opacities())[0]).toBeGreaterThan(0.05);
  await expect(photos.last()).toHaveCSS('opacity', '0');
});

test('reduced motion keeps about photos visible without a delayed reveal', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const gallery = page.locator('#about-gallery');
  const photos = gallery.locator('.reveal-card');
  await expect(photos).toHaveCount(4);
  for (const photo of await photos.all()) await expect(photo).toHaveCSS('opacity', '1');
  await gallery.evaluate((element) =>
    element.scrollIntoView({ block: 'center', behavior: 'instant' }),
  );
  const transitions = await photos.evaluateAll((elements) =>
    elements.flatMap((element) =>
      getComputedStyle(element).transitionDuration.split(',').map(parseFloat),
    ),
  );
  expect(transitions.every((duration) => duration <= 0.01)).toBe(true);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  for (const photo of await photos.all()) await expect(photo).toHaveCSS('opacity', '1');
});

test('section text fades in, resets outside the viewport, and replays on return', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const footer = page.locator('footer');

  for (const selector of [
    '#hero .hero__intro',
    '#moed-kamilla .biography > .content-copy:first-child',
    '#klienter .story-quotes',
  ]) {
    const text = page.locator(selector);
    for (let visit = 0; visit < 2; visit++) {
      await footer.evaluate((element) =>
        element.scrollIntoView({ block: 'center', behavior: 'instant' }),
      );
      await expect(text).not.toBeInViewport();
      await expect(text).toHaveCSS('opacity', '0');
      await text.evaluate((element) =>
        element.scrollIntoView({ block: 'center', behavior: 'instant' }),
      );
      // Observe the interpolation itself: jumping directly from hidden to shown must fail.
      await expect
        .poll(
          () =>
            text.evaluate((element) => {
              const opacity = Number(getComputedStyle(element).opacity);
              return opacity > 0.02 && opacity < 0.98;
            }),
          { intervals: [20, 40, 60] },
        )
        .toBe(true);
      await expect(text).toHaveCSS('opacity', '1');
    }
  }
});

test('service cards reveal in order, appear after horizontal navigation, and replay after exit', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const track = page.locator('.service-track');
  const cards = track.locator('.service-card');
  const showNextCard = async () => {
    await track.focus();
    const startingPosition = await track.evaluate((element) => element.scrollLeft);
    await page.keyboard.press('ArrowRight');
    await expect
      .poll(() => track.evaluate((element) => element.scrollLeft))
      .toBeGreaterThan(startingPosition + 1);
    let previous = -1;
    let settledSamples = 0;
    await expect
      .poll(
        async () => {
          const current = await track.evaluate((element) => element.scrollLeft);
          settledSamples = Math.abs(current - previous) < 0.5 ? settledSamples + 1 : 0;
          previous = current;
          return settledSamples;
        },
        { intervals: [50] },
      )
      .toBeGreaterThanOrEqual(3);
  };
  const opacities = () =>
    cards.evaluateAll((elements) =>
      elements.map((element) => Number(getComputedStyle(element).opacity)),
    );
  await expect(cards).toHaveCount(4);
  await expect.poll(async () => (await opacities()).every((opacity) => opacity === 0)).toBe(true);

  await track.evaluate((element) =>
    element.scrollIntoView({ block: 'center', behavior: 'instant' }),
  );
  if (isMobile) {
    // A narrow peek of the next card need not animate before horizontal navigation.
    await expect(cards.first()).toHaveCSS('opacity', '1');
    await showNextCard();
    await expect(cards.nth(1)).toBeInViewport({ ratio: 0.5 });
    await expect(cards.nth(1)).toHaveCSS('opacity', '1');
  } else {
    const firstShownAt: Array<number | null> = [null, null];
    const startedAt = Date.now();
    await expect
      .poll(
        async () => {
          const values = (await opacities()).slice(0, 2);
          values.forEach((opacity, index) => {
            if (opacity > 0.05 && firstShownAt[index] === null)
              firstShownAt[index] = Date.now() - startedAt;
          });
          return values.every((opacity) => opacity >= 0.99);
        },
        { intervals: [20, 40, 60], timeout: 6000 },
      )
      .toBe(true);
    expect(firstShownAt[1]! - firstShownAt[0]!).toBeGreaterThan(100);
  }

  // Use native keyboard scrolling until the last, initially clipped card arrives.
  for (let step = 0; step < 3; step++) {
    const remaining = await track.evaluate(
      (element) => element.scrollWidth - element.clientWidth - element.scrollLeft,
    );
    if (remaining < 8) break;
    await showNextCard();
  }
  await expect(cards.last()).toBeInViewport({ ratio: 0.5 });
  await expect(cards.last()).toHaveCSS('opacity', '1');

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(track).not.toBeInViewport();
  await expect.poll(async () => (await opacities()).every((opacity) => opacity === 0)).toBe(true);
  await track.evaluate((element) =>
    element.scrollIntoView({ block: 'center', behavior: 'instant' }),
  );
  await expect
    .poll(
      async () => {
        const opacity = (await opacities())[3];
        return opacity > 0.02 && opacity < 0.98;
      },
      { intervals: [20, 40, 60] },
    )
    .toBe(true);
  await expect(cards.last()).toHaveCSS('opacity', '1');
});

test('reduced motion keeps revealed content opaque and stationary without delays', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const targets = page.locator('[appScrollReveal]');
  await expect.poll(() => targets.count()).toBeGreaterThan(10);
  const allImmediatelyReadable = () =>
    targets.evaluateAll((elements) =>
      elements.every((element) => {
        const style = getComputedStyle(element);
        const noTranslation =
          style.translate === 'none' ||
          style.translate.split(/\s+/).every((value) => Number.parseFloat(value) === 0);
        const noTransform =
          style.transform === 'none' || new DOMMatrixReadOnly(style.transform).isIdentity;
        const timings = `${style.transitionDuration},${style.transitionDelay}`
          .split(',')
          .map(Number.parseFloat);
        return (
          Number(style.opacity) === 1 &&
          noTranslation &&
          noTransform &&
          timings.every((time) => time <= 0.01)
        );
      }),
    );
  await expect.poll(allImmediatelyReadable).toBe(true);
  await page
    .locator('.service-track')
    .evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect.poll(allImmediatelyReadable).toBe(true);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect.poll(allImmediatelyReadable).toBe(true);

  // Changing the OS preference while on the page must also release offscreen content.
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('#moed-kamilla .biography > .content-copy').first()).toHaveCSS(
    'opacity',
    '0',
  );
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(allImmediatelyReadable).toBe(true);
});

test('hero loads the responsive portrait background without video requests', async ({
  page,
  isMobile,
}) => {
  const videoRequests: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.endsWith('.mp4')) videoRequests.push(request.url());
  });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const image = page.locator('#hero picture img');
  await expect(image).toBeVisible();
  await expect(image).toHaveJSProperty('complete', true);
  await expect
    .poll(() => image.evaluate((element) => (element as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);
  const portraitSource = isMobile
    ? '/assets/kamilla-story-intro-portrait-poster.jpg'
    : '/assets/kamilla-portrait.jpg';
  const expectedSource = new URL(portraitSource, page.url()).href;
  await expect(image).toHaveJSProperty('currentSrc', expectedSource);
  await expect(page.locator('#hero video')).toHaveCount(0);
  await expect(page.locator('.hero__controls')).toHaveCount(0);
  expect(videoRequests).toEqual([]);
});

test('smallest mobile layout fits a 320px viewport', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/');
  await expect(page.locator('h1')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  for (const description of await page.locator('.hero__programs .program-card p').all()) {
    expect(
      await description.evaluate((element) => element.scrollWidth - element.clientWidth),
    ).toBeLessThanOrEqual(1);
  }
});
