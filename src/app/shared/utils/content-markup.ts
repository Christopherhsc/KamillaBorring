export type ContentMode = 'inline' | 'block';

const inlineTags = new Set([
  'BR',
  'WBR',
  'STRONG',
  'B',
  'EM',
  'I',
  'U',
  'S',
  'DEL',
  'INS',
  'SUB',
  'SUP',
  'CODE',
  'KBD',
  'SAMP',
  'VAR',
  'ABBR',
  'CITE',
  'Q',
  'MARK',
  'SMALL',
  'SPAN',
]);
const blockSelector =
  'address,article,aside,blockquote,caption,colgroup,dd,details,dialog,div,dl,dt,figcaption,' +
  'figure,footer,h1,h2,h3,h4,h5,h6,header,hr,li,main,nav,ol,p,pre,section,summary,table,' +
  'tbody,td,tfoot,th,thead,tr,ul';

function parseContent(value: string): HTMLTemplateElement {
  // Template contents are inert: they are never attached to the live document.
  const template = document.createElement('template');
  template.innerHTML = value;
  return template;
}

/** Plain labels for accessibility and mail metadata, never visitor-entered text. */
export function contentText(value: string): string {
  const template = parseContent(value);
  template.content
    .querySelectorAll('script,style,template,iframe,object,embed')
    .forEach((node) => node.remove());
  template.content.querySelectorAll(`br,${blockSelector}`).forEach((node) => {
    node.before(document.createTextNode(' '));
    node.after(document.createTextNode(' '));
  });
  return (template.content.textContent ?? '').replace(/\s+/g, ' ').trim();
}

/** Receives Angular-sanitized HTML and returns a normal string for another sanitized binding. */
export function formatContentHtml(html: string, mode: ContentMode): string {
  const template = parseContent(html);
  if (mode === 'inline') {
    for (const element of Array.from(template.content.querySelectorAll('*')).reverse()) {
      if (!inlineTags.has(element.tagName)) {
        const children = Array.from(element.childNodes);
        if (element.matches(blockSelector)) {
          element.replaceWith(
            document.createTextNode(' '),
            ...children,
            document.createTextNode(' '),
          );
        } else {
          element.replaceWith(...children);
        }
      } else {
        for (const attribute of Array.from(element.attributes))
          element.removeAttribute(attribute.name);
      }
    }
    return template.innerHTML;
  }

  for (const link of template.content.querySelectorAll('a[target="_blank"]')) {
    link.setAttribute('rel', 'noopener noreferrer');
  }
  if (template.content.querySelector(blockSelector)) return template.innerHTML;

  // Preserve the established plain-text article format, including inline tags
  // that span a line/paragraph break, without splitting HTML attributes.
  const walker = document.createTreeWalker(template.content, NodeFilter.SHOW_TEXT);
  const textNodes: Text[] = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode as Text);
  const breaks: HTMLBRElement[] = [];
  for (const text of textNodes) {
    const parts = text.data.replace(/\r\n?/g, '\n').split(/(\n[\t ]*\n(?:\s*\n)*|\n)/);
    if (parts.length === 1) continue;
    const replacement = document.createDocumentFragment();
    for (const part of parts) {
      if (part.startsWith('\n')) {
        const br = document.createElement('br');
        replacement.append(br);
        if (part.length > 1) breaks.push(br);
      } else {
        replacement.append(document.createTextNode(part));
      }
    }
    text.replaceWith(replacement);
  }
  const result = document.createElement('div');
  for (const boundary of breaks) {
    const range = document.createRange();
    range.setStart(template.content, 0);
    range.setEndBefore(boundary);
    const paragraph = document.createElement('p');
    paragraph.append(range.extractContents());
    if (paragraph.textContent?.trim() || paragraph.querySelector('img,br'))
      result.append(paragraph);
    boundary.remove();
  }
  const last = document.createElement('p');
  last.append(template.content);
  if (last.textContent?.trim() || last.querySelector('img,br')) result.append(last);
  return result.innerHTML;
}
