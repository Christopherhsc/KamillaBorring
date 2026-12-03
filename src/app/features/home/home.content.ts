import { WEBSITE_CONTENT } from '../../core/config/website-content';
import { FaqItem } from '../../shared/components/accordion/accordion.component';

const FAQ_IDS = ['kalorier', 'atleter', 'opfoelgning', 'tilskud'] as const;

export const HOME_FAQS: readonly FaqItem[] = WEBSITE_CONTENT.section_6.spoergsmaal.map(
  (item, index) => ({
    id: FAQ_IDS[index] ?? `spoergsmaal-${index + 1}`,
    question: item.spoergsmaal,
    paragraphs: item.svar,
    ...('link_tekst' in item && item.link_tekst
      ? {
          link: {
            label: item.link_tekst,
            href: 'https://www.sygeforsikring.dk/tilskud/kliniske',
          },
        }
      : {}),
  }),
);
