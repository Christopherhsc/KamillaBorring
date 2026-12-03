import defaults from '../../../../indholdsguide.json';

export const WEBSITE_CONTENT = { ...defaults };

function matchesTemplate(value: unknown, template: unknown): boolean {
  if (typeof template === 'string') return typeof value === 'string';
  if (Array.isArray(template)) {
    return (
      Array.isArray(value) &&
      value.length === template.length &&
      template.every((item, index) => matchesTemplate(value[index], item))
    );
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  return Object.entries(template as Record<string, unknown>).every(
    ([key, item]) =>
      Object.hasOwn(value, key) && matchesTemplate((value as Record<string, unknown>)[key], item),
  );
}

export async function loadWebsiteContent(): Promise<void> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(new URL('indholdsguide.json', document.baseURI), {
      cache: 'no-store',
      signal: controller.signal,
    });
    if (!response.ok) throw new Error('Content request failed');
    const content: unknown = await response.json();
    if (!matchesTemplate(content, defaults)) throw new Error('Content structure is incomplete');
    Object.assign(WEBSITE_CONTENT, content);
  } catch (error) {
    console.warn('Using the bundled website content.', error);
  } finally {
    clearTimeout(timeout);
  }
}
