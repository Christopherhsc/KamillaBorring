import { expect, test } from '@playwright/test';
import defaults from '../indholdsguide.json';
import { SITE_CONFIG } from '../src/app/core/config/site.config';

test('editable text renders formatting, rich content, and working links across sections', async ({
  page,
}) => {
  const content = structuredClone(defaults);
  content.section_1.overskrift = 'Sunde <strong>vaner.</strong>';
  content.section_1.tekst = '<p>Plads til <em>dig</em>.</p><p>Et nyt afsnit.</p>';
  content.section_2.tekst[0] =
    '<p>Din <strong>hverdag</strong>.</p><ul><li>Madro</li><li>Energi</li></ul>';
  content.section_3.klienter[0].navn = '<strong>Agnes</strong>';
  content.section_3.klienter[0].tekst = 'En <em>god oplevelse</em><br>med plads til mig.';
  content.section_3.knap = '<strong>Trustpilot</strong>';
  const service = content.section_4.ydelser[0];
  service.titel = 'Træning <em>&amp; retning</em>';
  service.tekst =
    'Træn med retning<br>og <strong>overskud</strong>. ' +
    '<a href="/#kontaktformular">Kontakt fra kortet</a>';
  service.artikeltekst =
    '<h3>En plan til dig</h3><p>Første <strong>afsnit</strong>.</p>' +
    '<ol><li>Find dine mål</li><li>Tag næste skridt</li></ol>' +
    '<table><caption>Ugens plan</caption><thead><tr><th>Dag</th><th>Fokus</th></tr></thead>' +
    '<tbody><tr><td>Mandag</td><td>Styrke</td></tr></tbody></table>' +
    '<p><a href="/#kontaktformular">Kontakt Kamilla</a></p>' +
    '<img src="/assets/kamilla-training.jpg" alt="Træningseksempel" width="240">';
  content.section_4.laes_artikel = '<strong>Læs artikel</strong>';
  content.section_4.luk_artikel = 'Luk <em>artikel</em>';
  content.section_5.forloeb[0].tekst = '<p>Et <strong>personligt</strong> forløb.</p>';
  content.section_6.spoergsmaal[0].spoergsmaal = 'Hvordan <strong>starter</strong> jeg?';
  content.section_6.spoergsmaal[0].svar[0] =
    '<p>Vi starter med en samtale.</p><p><a href="/#kontaktformular">Gå til formularen</a></p>';
  content.section_7.navn = 'Kamilla <strong>Borring</strong>';
  await page.route('**/indholdsguide.json', (route) => route.fulfill({ json: content }));

  await page.goto('/');
  await expect(page.locator('h1 strong')).toHaveText('vaner.');
  await expect(page.locator('.hero__intro p')).toHaveCount(2);
  await expect(page.locator('.hero__intro em')).toHaveText('dig');
  const biography = page.locator('#moed-kamilla .biography');
  await expect(biography.locator('strong')).toHaveText('hverdag');
  await expect(biography.locator('li')).toHaveText(['Madro', 'Energi']);
  const review = page.locator('#klienter .story-quote-panel.is-active');
  await expect(review.locator('blockquote em')).toHaveText('god oplevelse');
  await expect(review.locator('blockquote br')).toHaveCount(1);
  await expect(review.locator('figcaption strong')).toHaveText('Agnes');
  await expect(page.locator('.story-chapter').first()).toHaveAttribute(
    'aria-label',
    'Vis afsnit 1: Agnes',
  );
  await expect(page.locator('.trustpilot-button img')).toHaveAttribute('alt', 'Trustpilot');
  await expect(page.locator('#klient-forloeb .content-copy strong')).toHaveText('personligt');
  await expect(page.locator('footer h2 strong')).toHaveText('Borring');

  const card = page.locator('.service-card').first();
  await expect(card.locator('h3 em')).toHaveText('& retning');
  await expect(card.locator('.service-copy > .content-copy br')).toHaveCount(1);
  await expect(card.locator('.service-copy > .content-copy strong')).toHaveText('overskud');
  await card.getByRole('link', { name: 'Kontakt fra kortet', exact: true }).click();
  await expect(page).toHaveURL(/#kontaktformular$/);
  await expect(page.locator('#service-article-dialog')).not.toBeVisible();
  const trigger = card.getByRole('button', { name: 'Læs artikel: Træning & retning', exact: true });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Træning & retning', exact: true });
  await expect(dialog.getByRole('heading', { name: 'En plan til dig', exact: true })).toBeVisible();
  await expect(dialog.locator('ol li')).toHaveText(['Find dine mål', 'Tag næste skridt']);
  await expect(dialog.getByRole('table', { name: 'Ugens plan' })).toContainText('Mandag');
  await expect(dialog.getByRole('link', { name: 'Kontakt Kamilla', exact: true })).toHaveAttribute(
    'href',
    '/#kontaktformular',
  );
  const articleImage = dialog.getByRole('img', { name: 'Træningseksempel', exact: true });
  await expect(articleImage).toBeVisible();
  await expect
    .poll(() => articleImage.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);
  for (const width of [320, 820, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => document.fonts.ready);
    await expect
      .poll(() =>
        dialog
          .locator('.article-dialog__body')
          .evaluate((element) => element.scrollWidth - element.clientWidth),
      )
      .toBeLessThanOrEqual(1);
  }
  await dialog.getByRole('link', { name: 'Kontakt Kamilla', exact: true }).click();
  await expect(dialog).not.toBeVisible();
  await expect(page).toHaveURL(/#kontaktformular$/);
  await expect(page.locator('#kontaktformular')).toBeInViewport();
  await expect(page.locator('#kontaktformular')).toBeFocused();
  await trigger.click();
  await dialog.getByRole('button', { name: 'Luk artikel', exact: true }).click();
  await expect(trigger).toBeFocused();

  const question = page.locator('#spoergsmaal details').first();
  await question.getByText('Hvordan starter jeg?', { exact: true }).click();
  await expect(question.locator('summary strong')).toHaveText('starter');
  await question.getByRole('link', { name: 'Gå til formularen', exact: true }).click();
  await expect(page).toHaveURL(/#kontaktformular$/);
  await expect(page.locator('#kontaktformular')).toBeInViewport();

  for (const width of [320, 820, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => document.fonts.ready);
    // Viewport units may update on the frame after setViewportSize resolves.
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth))
      .toBeLessThanOrEqual(1);
  }
  content.section_1.tekst = 'En <strong>opdateret tekst</strong> efter genindlæsning.';
  await page.reload();
  await expect(page.locator('.hero__intro strong')).toHaveText('opdateret tekst');
});

test('content HTML removes executable markup and prevents nested interactive controls in labels', async ({
  page,
}) => {
  const content = structuredClone(defaults);
  await page.addInitScript(() => {
    (window as unknown as { htmlExecuted: boolean }).htmlExecuted = false;
  });
  const execute = 'window.htmlExecuted=true';
  content.section_2.tekst[0] =
    `<p onclick="${execute}" style="position:fixed">Bevar teksten</p>` +
    `<script>${execute}</script><style>body{display:none}</style>` +
    `<iframe srcdoc="<script>${execute}</script>"></iframe>` +
    '<form><input value="Injected"><button>Injected button</button></form>' +
    `<img src="/missing-html-test-image.png" onerror="${execute}" alt="Kontrolbillede">` +
    `<a href="javascript:${execute}">Usikker destination</a>`;
  content.section_1.forloeb[0].titel =
    '<a href="https://example.com/"><strong>Klientforløb</strong></a>';
  content.section_6.kontaktformular.naeste =
    '<a href="https://example.com/"><strong>Næste</strong></a>';
  await page.route('**/indholdsguide.json', (route) => route.fulfill({ json: content }));
  await page.route('**/missing-html-test-image.png', (route) => route.fulfill({ status: 404 }));
  await page.goto('/');
  const biography = page.locator('#moed-kamilla .biography');
  const injected = biography.locator('> .content-copy').first();
  await expect(biography).toContainText('Bevar teksten');
  await expect(injected.locator('script, style, iframe, form, input, button')).toHaveCount(0);
  await expect(injected.locator('[onclick], [onerror], [style]')).toHaveCount(0);
  await expect(biography.getByRole('link', { name: 'Usikker destination' })).not.toHaveAttribute(
    'href',
    /^\s*javascript:/i,
  );
  await biography.getByText('Bevar teksten', { exact: true }).click();
  await expect
    .poll(() =>
      biography
        .getByRole('img', { name: 'Kontrolbillede' })
        .evaluate((image: HTMLImageElement) => image.complete),
    )
    .toBe(true);
  expect(
    await page.evaluate(() => (window as unknown as { htmlExecuted: boolean }).htmlExecuted),
  ).toBe(false);
  const heroLink = page.locator('.hero__programs .program-card').first();
  await expect(heroLink.locator('a, button, input')).toHaveCount(0);
  await expect(heroLink.locator('strong')).toHaveText('Klientforløb');
  const next = page.locator('#kontaktformular').getByRole('button', { name: 'Næste', exact: true });
  await expect(next.locator('a, button, input')).toHaveCount(0);
  await expect(next.locator('strong')).toHaveText('Næste');
});

test('formatted form copy remains plain in values and mail while visitor input stays unchanged', async ({
  page,
}) => {
  test.skip(
    !SITE_CONFIG.web3FormsAccessKey?.trim(),
    'Requires a configured form; requests are mocked.',
  );
  const content = structuredClone(defaults);
  const copy = content.section_6.kontaktformular;
  copy.overskrift = '<strong>Kontaktformular</strong>';
  copy.maal_overskrift = '<em>Mine mål</em>';
  copy.maal[0] = '<strong>Styrke</strong><br>og balance';
  copy.opfoelgning_overskrift = '<strong>Min opfølgning</strong>';
  copy.opfoelgning[0] = '<em>Online</em> &amp; samtale';
  copy.besked_felt = '<strong>Min besked</strong>';
  copy.fornavn = '<strong>Fornavn</strong>';
  copy.email_emne = 'Kontakt &amp; opfølgning';
  copy.naeste = '<strong>Næste</strong>';
  copy.send = '<strong>Send</strong> henvendelse';
  content.section_6.bookingvindue.navn = '<strong>Borring</strong> Coaching';
  const visitorMessage = 'Jeg skriver <strong>bogstavelige tags</strong> & en besked.';
  const visitorName = 'Anna <b>Test</b>';
  await page.route('**/indholdsguide.json', (route) => route.fulfill({ json: content }));
  await page.route('https://api.web3forms.com/**', (route) =>
    route.fulfill({ json: { success: true } }),
  );
  await page.goto('/#kontaktformular');
  const form = page.getByRole('form', { name: 'Kontaktformular', exact: true });
  const goal = form.getByRole('checkbox', { name: 'Styrke og balance', exact: true });
  await expect(goal).toHaveValue('Styrke og balance');
  await goal.check();
  await form.getByRole('button', { name: 'Næste', exact: true }).click();
  const followUp = form.getByRole('checkbox', { name: 'Online & samtale', exact: true });
  await expect(followUp).toHaveValue('Online & samtale');
  await followUp.check();
  await form.getByRole('button', { name: 'Næste', exact: true }).click();
  await form.getByLabel('Min besked', { exact: true }).fill(visitorMessage);
  await form.getByRole('button', { name: 'Næste', exact: true }).click();
  await page.locator('#contact-first-name').fill(visitorName);
  await page.locator('#contact-last-name').fill('Jensen');
  await page.locator('#contact-email').fill('anna@example.com');
  await page.locator('#contact-phone').fill('+45 12 34 56 78');
  const pendingRequest = page.waitForRequest('https://api.web3forms.com/submit');
  await form.getByRole('button', { name: 'Send henvendelse', exact: true }).click();
  const payload = (await pendingRequest).postDataJSON();
  expect(payload).toMatchObject({
    subject: 'Kontakt & opfølgning',
    from_name: 'Borring Coaching',
    name: `${visitorName} Jensen`,
  });
  for (const expected of [
    `Fornavn: ${visitorName}`,
    'Mine mål',
    '• Styrke og balance',
    'Min opfølgning',
    '• Online & samtale',
    'Min besked',
    visitorMessage,
  ])
    expect(payload.message).toContain(expected);
  expect(payload.message).not.toContain('<em>');
  expect(payload.message).not.toContain('<br>');
  expect(payload.message).not.toContain('&amp;');
  await expect(form.getByRole('status')).toHaveText(copy.indsendt);
});
