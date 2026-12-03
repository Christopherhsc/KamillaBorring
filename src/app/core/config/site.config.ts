import { WEBSITE_CONTENT } from './website-content';

/** Public destinations. Empty editable contact/image fields hide their links. */
export const SITE_CONFIG: {
  brand: string;
  bookingUrl: string | null;
  bookingQrImage: string | null;
  contactEmail: string | null;
  web3FormsAccessKey: string | null;
  contactPhone: string;
  contactPhoneLabel: string;
  instagramHandle: string;
  instagramUrl: string;
  reviewsUrl: string | null;
} = {
  brand: WEBSITE_CONTENT.section_6.bookingvindue.navn,
  bookingUrl: 'https://borringcoaching.planway.com',
  bookingQrImage: WEBSITE_CONTENT.section_7.qr_billede || null,
  contactEmail: WEBSITE_CONTENT.section_7.email || null,
  // Public form key from Web3Forms; its verified account determines the recipient.
  web3FormsAccessKey: '39020d6e-bce5-4a0c-b852-df8dcc8b9686',
  contactPhone: WEBSITE_CONTENT.section_7.telefon.replace(/\s+/g, ''),
  contactPhoneLabel: WEBSITE_CONTENT.section_7.telefon,
  instagramHandle: WEBSITE_CONTENT.section_7.instagram,
  instagramUrl: WEBSITE_CONTENT.section_7.instagram
    ? 'https://www.instagram.com/' + WEBSITE_CONTENT.section_7.instagram.replace(/^@/, '') + '/'
    : '',
  reviewsUrl: 'https://www.trustpilot.com/review/borringcoaching.dk',
};
