import { expect, test, type Page, type Route } from '@playwright/test';
import content from '../indholdsguide.json';
import { SITE_CONFIG } from '../src/app/core/config/site.config';

const copy = content.section_6.kontaktformular;
const submitUrl = 'https://api.web3forms.com/submit';
const hasAccessKey = Boolean(SITE_CONFIG.web3FormsAccessKey?.trim());
const message = 'Jeg vil gerne finde en stabil træningsrytme.';

const contactForm = (page: Page) => page.getByRole('form', { name: copy.overskrift, exact: true });

async function completeContactForm(page: Page, followUps = [2]): Promise<void> {
  await page.goto('/#kontaktformular');
  const form = contactForm(page);
  const next = form.getByRole('button', { name: copy.naeste, exact: true });
  await form.getByRole('checkbox', { name: copy.maal[1], exact: true }).check();
  await form.getByRole('checkbox', { name: copy.maal[2], exact: true }).check();
  await next.click();
  for (const index of followUps) {
    await form.getByRole('checkbox', { name: copy.opfoelgning[index], exact: true }).check();
  }
  await next.click();
  await form.getByLabel(copy.besked_felt, { exact: true }).fill(message);
  await next.click();
  await page.locator('#contact-first-name').fill(' Anna ');
  await page.locator('#contact-last-name').fill(' Jensen ');
  await page.locator('#contact-email').fill('anna@example.com');
  await page.locator('#contact-phone').fill(' +45 12 34 56 78 ');
}

async function expectFormFits(page: Page, width: number): Promise<void> {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const bounds = await contactForm(page).boundingBox();
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
}

// Even with a real public access key configured, browser tests must never send mail.
test.beforeEach(async ({ page }) => {
  await page.route('https://api.web3forms.com/**', (route) =>
    route.fulfill({ status: 500, json: { success: false } }),
  );
});

test('contact form validates each step and preserves answers when navigating back', async ({
  page,
}) => {
  const requests: string[] = [];
  page.on('request', (request) => {
    if (request.url() === submitUrl) requests.push(request.method());
  });
  await page.goto('/#kontaktformular');
  const form = contactForm(page);
  const next = form.getByRole('button', { name: copy.naeste, exact: true });
  const previous = form.getByRole('button', { name: copy.tilbage, exact: true });
  const progress = form.getByRole('progressbar');
  await expect(progress).toHaveAttribute('value', '1');
  await next.click();
  await expect(form.getByRole('alert')).toHaveText(copy.maal_fejl);
  await expect(progress).toHaveAttribute('value', '1');
  await expect(form.getByRole('checkbox').first()).toBeFocused();

  await form.getByRole('checkbox', { name: copy.maal[1], exact: true }).check();
  await form.getByRole('checkbox', { name: copy.maal[2], exact: true }).check();
  await next.click();
  await expect(progress).toHaveAttribute('value', '2');
  await expect(form.locator('legend')).toBeFocused();
  await next.click();
  await expect(form.getByRole('alert')).toHaveText(copy.opfoelgning_fejl);
  await expect(progress).toHaveAttribute('value', '2');
  await expect(form.getByRole('radio')).toHaveCount(0);
  await expect(form.getByText(copy.opfoelgning_tekst, { exact: true })).toBeVisible();
  const firstFollowUp = form.getByRole('checkbox', {
    name: copy.opfoelgning[0],
    exact: true,
  });
  const thirdFollowUp = form.getByRole('checkbox', {
    name: copy.opfoelgning[2],
    exact: true,
  });
  await expect(firstFollowUp).toBeFocused();
  await thirdFollowUp.focus();
  await page.keyboard.press('Space');
  await expect(thirdFollowUp).toBeChecked();
  await firstFollowUp.check();
  await expect(firstFollowUp).toBeChecked();
  await expect(thirdFollowUp).toBeChecked();
  await thirdFollowUp.focus();
  await page.keyboard.press('Space');
  await expect(thirdFollowUp).not.toBeChecked();
  await expect(firstFollowUp).toBeChecked();
  await firstFollowUp.uncheck();
  await next.click();
  await expect(progress).toHaveAttribute('value', '2');
  await expect(form.getByRole('alert')).toHaveText(copy.opfoelgning_fejl);
  await thirdFollowUp.check();
  await firstFollowUp.check();
  await previous.click();
  await expect(form.getByRole('checkbox', { name: copy.maal[1], exact: true })).toBeChecked();
  await expect(form.getByRole('checkbox', { name: copy.maal[2], exact: true })).toBeChecked();
  await next.click();
  await expect(firstFollowUp).toBeChecked();
  await expect(thirdFollowUp).toBeChecked();
  await expect(
    form.getByRole('checkbox', { name: copy.opfoelgning[1], exact: true }),
  ).not.toBeChecked();
  await next.click();
  await expect(progress).toHaveAttribute('value', '3');
  await form.getByLabel(copy.besked_felt, { exact: true }).fill(message);
  await next.click();
  await expect(progress).toHaveAttribute('value', '4');
  await previous.click();
  await expect(form.getByLabel(copy.besked_felt, { exact: true })).toHaveValue(message);
  await next.click();
  await expect(form.getByLabel('Land', { exact: true })).toHaveCount(0);

  const send = form.getByRole('button', { name: copy.send, exact: true });
  await send.click();
  await expect(form.getByRole('alert')).toHaveText(copy.kontakt_fejl);
  await expect(page.locator('#contact-first-name')).toBeFocused();
  await page.locator('#contact-first-name').fill('   ');
  await page.locator('#contact-last-name').fill('Jensen');
  await page.locator('#contact-email').fill('ugyldig');
  await page.locator('#contact-phone').fill('+45 12 34 56 78');
  await send.click();
  await expect(page.locator('#contact-first-name')).toBeFocused();
  await page.locator('#contact-first-name').fill('Anna');
  await send.click();
  await expect(page.locator('#contact-email')).toBeFocused();
  await expect(page.locator('#contact-email')).toHaveAttribute('aria-invalid', 'true');
  await page.locator('#contact-email').fill('anna@example.com');
  await previous.click();
  await next.click();
  await expect(page.locator('#contact-first-name')).toHaveValue('Anna');
  await expect(page.locator('#contact-email')).toHaveValue('anna@example.com');
  await expect(
    form.getByText(hasAccessKey ? copy.email_info : copy.email_mangler, { exact: true }),
  ).toBeVisible();
  await expect(form.locator('a[href^="mailto:"]')).toHaveCount(0);
  expect(requests).toEqual([]);
});

test('contact form fits at 320px and all choices and contact fields remain reachable', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/#kontaktformular');
  await page.evaluate(() => document.fonts.ready);
  const form = contactForm(page);
  const next = form.getByRole('button', { name: copy.naeste, exact: true });
  await expectFormFits(page, 320);
  await form.getByRole('checkbox').last().check();
  await next.click();
  await expectFormFits(page, 320);
  await form.getByRole('checkbox').last().check();
  await next.click();
  await expectFormFits(page, 320);
  await next.click();
  await expect(form.getByRole('progressbar')).toHaveAttribute('value', '4');
  await expectFormFits(page, 320);
  await expect(form.getByRole('textbox')).toHaveCount(4);
  await expect(form.getByRole('combobox')).toHaveCount(0);
  for (const field of await form.locator('.contact-form__fields input').all()) {
    await field.scrollIntoViewIfNeeded();
    await expect(field).toBeInViewport();
    await expect(field).toBeEditable();
  }
  await expect(form.locator('input[name="botcheck"]')).toBeHidden();
});

test('an unconfigured form explains unavailability without making a request', async ({ page }) => {
  test.skip(hasAccessKey, 'Checks the safe state before a Web3Forms key is configured.');
  let requests = 0;
  page.on('request', (request) => {
    if (request.url() === submitUrl) requests++;
  });
  await completeContactForm(page);
  const form = contactForm(page);
  await form.getByRole('button', { name: copy.send, exact: true }).click();
  await expect(form.getByRole('alert')).toHaveText(copy.email_mangler);
  await expect(form.getByRole('status')).toHaveCount(0);
  await expect(page.locator('#contact-first-name')).toHaveValue('Anna');
  expect(requests).toBe(0);
});

test.describe('configured Web3Forms submission', () => {
  test.skip(!hasAccessKey, 'Configure a public key; use an isolated copy with a fake key for QA.');

  test('sends all four steps once and waits for acceptance before showing success', async ({
    page,
  }) => {
    let releaseResponse!: () => void;
    const responseGate = new Promise<void>((resolve) => (releaseResponse = resolve));
    let requests = 0;
    await page.route(submitUrl, async (route) => {
      requests++;
      await responseGate;
      await route.fulfill({ json: { success: true } });
    });
    await completeContactForm(page, [3, 0, 2]);
    const form = contactForm(page);
    const previous = form.getByRole('button', { name: copy.tilbage, exact: true });
    const next = form.getByRole('button', { name: copy.naeste, exact: true });
    await previous.click();
    await previous.click();
    await form.getByRole('checkbox', { name: copy.opfoelgning[2], exact: true }).uncheck();
    const lastFollowUp = form.getByRole('checkbox', {
      name: copy.opfoelgning[3],
      exact: true,
    });
    await lastFollowUp.uncheck();
    await lastFollowUp.check();
    await next.click();
    await next.click();
    const requestReceived = page.waitForRequest(submitUrl);
    await form.getByRole('button', { name: copy.send, exact: true }).click();
    const request = await requestReceived;
    expect(request.method()).toBe('POST');
    expect(request.headers()['content-type']).toContain('application/json');
    const payload = request.postDataJSON();
    expect(payload).toMatchObject({
      access_key: SITE_CONFIG.web3FormsAccessKey!.trim(),
      subject: copy.email_emne,
      from_name: SITE_CONFIG.brand,
      name: 'Anna Jensen',
      email: 'anna@example.com',
      phone: '+45 12 34 56 78',
      botcheck: false,
    });
    expect(payload).not.toHaveProperty('country');
    for (const text of [
      'Anna',
      'Jensen',
      'anna@example.com',
      '+45 12 34 56 78',
      copy.maal[1],
      copy.maal[2],
      copy.opfoelgning[0],
      copy.opfoelgning[3],
      message,
    ]) {
      expect(payload.message).toContain(text);
    }
    expect(payload.message).not.toContain(copy.maal[0]);
    expect(payload.message).not.toMatch(/^Land:/m);
    expect(payload.message).not.toContain(copy.opfoelgning[1]);
    expect(payload.message).not.toContain(copy.opfoelgning[2]);
    const lines: string[] = payload.message.split(/\r?\n/);
    const followUpStart = lines.indexOf(copy.opfoelgning_overskrift) + 1;
    expect(followUpStart).toBeGreaterThan(0);
    const followUpEnd = lines.indexOf('', followUpStart);
    expect(lines.slice(followUpStart, followUpEnd)).toEqual([
      `• ${copy.opfoelgning[0]}`,
      `• ${copy.opfoelgning[3]}`,
    ]);
    await expect(form.getByRole('button', { name: copy.sender, exact: true })).toBeDisabled();
    await expect(form.getByRole('button', { name: copy.tilbage, exact: true })).toBeDisabled();
    await expect(page.locator('#contact-email')).toBeDisabled();
    await expect(form.getByRole('status')).toHaveCount(0);
    // Also guard repeated keyboard/programmatic submit events while the button is disabled.
    await form.evaluate((element) => {
      element.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      element.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    releaseResponse();
    await expect(form.getByRole('status')).toContainText(copy.indsendt);
    await expect(form.getByRole('status')).toBeFocused();
    await expect(form.getByRole('button', { name: copy.send, exact: true })).toHaveCount(0);
    await expect(form.getByRole('progressbar')).toHaveCount(0);
    expect(requests).toBe(1);
    await expect(page).toHaveURL(/#kontaktformular$/);
  });

  test('a filled honeypot is rejected without sending a request', async ({ page }) => {
    let requests = 0;
    page.on('request', (request) => {
      if (request.url() === submitUrl) requests++;
    });
    await completeContactForm(page);
    const form = contactForm(page);
    const honeypot = form.locator('input[name="botcheck"]');
    await expect(honeypot).toBeHidden();
    await honeypot.evaluate((element) => {
      (element as HTMLInputElement).checked = true;
      element.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await form.getByRole('button', { name: copy.send, exact: true }).click();
    await expect(form.getByRole('alert')).toHaveText(copy.afsendelse_fejl);
    await expect(form.getByRole('status')).toHaveCount(0);
    expect(requests).toBe(0);
  });

  for (const failure of [
    { name: 'rejection', status: 400, success: false },
    { name: 'quota exhaustion', status: 429, success: false },
    { name: 'HTTP failure despite a success flag', status: 500, success: true },
    { name: 'negative success flag despite HTTP 200', status: 200, success: false },
  ]) {
    test(`${failure.name} preserves answers and allows an explicit retry`, async ({ page }) => {
      let requests = 0;
      await page.route(submitUrl, (route) => {
        requests++;
        return requests === 1
          ? route.fulfill({ status: failure.status, json: { success: failure.success } })
          : route.fulfill({ json: { success: true } });
      });
      await page.setViewportSize({ width: 320, height: 700 });
      await completeContactForm(page);
      const form = contactForm(page);
      const send = form.getByRole('button', { name: copy.send, exact: true });
      await send.click();
      await expect(form.getByRole('alert')).toHaveText(copy.afsendelse_fejl);
      await expect(form.getByRole('status')).toHaveCount(0);
      await expect(send).toBeEnabled();
      await expect(page.locator('#contact-first-name')).toHaveValue('Anna');
      await expect(page.locator('#contact-email')).toHaveValue('anna@example.com');
      await expectFormFits(page, 320);
      await form.getByRole('button', { name: copy.tilbage, exact: true }).click();
      await expect(form.getByLabel(copy.besked_felt, { exact: true })).toHaveValue(message);
      await form.getByRole('button', { name: copy.naeste, exact: true }).click();
      expect(requests).toBe(1);
      await send.click();
      await expect(form.getByRole('status')).toContainText(copy.indsendt);
      await expectFormFits(page, 320);
      expect(requests).toBe(2);
    });
  }

  for (const failure of ['network failure', 'invalid JSON'] as const) {
    test(`${failure} never claims success and keeps the entered details`, async ({ page }) => {
      let requests = 0;
      await page.route(submitUrl, (route) => {
        requests++;
        return failure === 'network failure'
          ? route.abort('failed')
          : route.fulfill({ contentType: 'application/json', body: '{' });
      });
      await completeContactForm(page);
      const form = contactForm(page);
      const send = form.getByRole('button', { name: copy.send, exact: true });
      await send.click();
      await expect(form.getByRole('alert')).toHaveText(copy.afsendelse_ukendt);
      await expect(form.getByRole('status')).toHaveCount(0);
      await expect(send).toBeEnabled();
      await expect(page.locator('#contact-email')).toHaveValue('anna@example.com');
      expect(requests).toBe(1);
    });
  }

  test('a stalled request times out without automatic retry or a success message', async ({
    page,
  }) => {
    await page.clock.install();
    let holdRoute!: (route: Route) => void;
    const pendingRoute = new Promise<Route>((resolve) => (holdRoute = resolve));
    let requests = 0;
    await page.route(submitUrl, (route) => {
      requests++;
      holdRoute(route);
    });
    await completeContactForm(page);
    const form = contactForm(page);
    await form.getByRole('button', { name: copy.send, exact: true }).click();
    const route = await pendingRoute;
    await expect(form.getByRole('button', { name: copy.sender, exact: true })).toBeDisabled();
    await page.clock.fastForward(20_001);
    await expect(form.getByRole('alert')).toHaveText(copy.afsendelse_ukendt);
    await expect(form.getByRole('status')).toHaveCount(0);
    await expect(form.getByRole('button', { name: copy.send, exact: true })).toBeEnabled();
    await expect(page.locator('#contact-email')).toHaveValue('anna@example.com');
    expect(requests).toBe(1);
    // Release the intercepted request after the browser has cancelled it.
    await route.abort().catch(() => undefined);
  });
});
