# Borring Coaching

Local Angular rebuild of Kamilla’s existing website, incorporating the corrections in `Hjemmeside.pdf` and the later seven-page `Din afsnitstekst.pdf`. Angular 21, standalone components, strict TypeScript, signals, SCSS, client-side routing, and no server-side rendering or backend.

## Run locally

```sh
npm ci
npm start
```

Open http://localhost:4200. Node 22.22.0 works with this project; supported versions are declared in `package.json`.

## Structure

```text
src/app/
  core/config/site.config.ts       Public brand/contact/review configuration
  features/home/
    home.component.*              Page composition
    home.content.ts               FAQ content adapter
    sections/
      hero/                       Hero image, introduction, programme links
      about/                      Biography, sequential photo reveal, insurance
      testimonials/               Two client stories, ratings, and training videos
      services/                   Service carousel and article dialog
      programs/                   Client and athlete programme details
      contact/                    FAQ and four-step contact form
  shared/
    toolbar/                      Responsive navigation
    footer/                       Site footer
    directives/
      scroll-reveal.directive.ts  Reusable reveal/reset behavior for text and cards
    components/
      section-heading/            Reusable editorial section heading
      service-icon/               Outline dumbbell, bowl, leaf, and trophy icons
      star-rating/                Accessible five-star review rating
      program-card/               Programme link card
      accordion/                  Accessible FAQ disclosures
    theme/
      _tokens.scss                Colours, spacing, widths, radii, fonts
      _typography.scss            Local fonts and text styles
      _base.scss                  Reset, focus, reduced motion
      _utilities.scss             Containers, buttons, shared utilities
      _motion.scss                Shared scroll reveal styling
      _index.scss                 Global theme entry point
public/assets/                    Original images, fonts, videos, PDF logo
```

The root SCSS imports the shared theme once. Component SCSS holds layout-specific rules. Prefer CSS variables from `_tokens.scss` for site-wide changes; introduce shared components when they are reused rather than creating an abstraction for every section. No UI framework or animation package is required.

At widths up to 760px, `--section-space` uses `clamp(2.5rem, 6vw, 3rem)`, giving typical mobile section padding of 40px instead of 64px. Tablet and desktop spacing, the contact section's own spacing, and the space reserved for client videos remain unchanged.

The “Et forløb med plads til dig.” section is hidden without reserving space at widths up to 760px. The two hero programme cards lead to `#kontaktformular` at those widths; above 760px, they retain their `#klient-forloeb` and `#atlet-forloeb` destinations and the programme section remains visible.

Hero programme descriptions use `overflow-wrap: anywhere` so long words in the PDF copy remain inside their cards at 320px without reducing the font size or changing card spacing.

## Editing content

The root `indholdsguide.json` contains the editable website text and image paths in seven numbered sections, in page order. It is copied into the production output and loaded before the app starts, so replacing the deployed JSON updates content on the next page load. The bundled copy is used if the file is missing or invalid.

Section components keep their layout, typography, image dimensions, crop positions, icons, and video settings. Content adapters in `home.content.ts` and `testimonials.content.ts` retain FAQ anchors and video behavior while taking their copy and poster paths from the JSON.

Editorial text fields support HTML formatting. For example:

```json
"tekst": "Få en kost, der understøtter dine mål, din præstation og din sundhed<br>uden unødige forbud."
```

Longer body text, FAQ answers, and articles also support paragraphs, lists, links, headings, tables, and images. For example:

```json
"artikeltekst": "<p>Første afsnit med <strong>fed tekst</strong> og <em>kursiv</em>.</p><ul><li>Første punkt</li><li>Andet punkt</li></ul><p><a href=\"/#kontaktformular\">Kontakt Kamilla</a></p>"
```

Keep the whole value inside one JSON string. Escape double quotes in HTML attributes as `\"`; `<br>` needs no escaping. `&amp;` displays an ampersand, and `&lt;strong&gt;` displays a literal tag instead of applying formatting. Headings, button labels, form labels, and text inside existing links support inline formatting such as `<br>`, `<strong>`, `<em>`, `<u>`, `<s>`, `<sub>`, `<sup>`, and `<code>`; they cannot contain additional links, lists, or controls. Email addresses, phone numbers, Instagram handles, URLs, and image paths remain plain technical values.

The shared `ContentHtmlDirective` renders content through Angular's HTML sanitizer; never bypass it with `bypassSecurityTrustHtml`. Scripts, event handlers, inline CSS, iframes, and embedded forms are not supported. The shared `contentText` helper/pipe supplies plain text for accessible names, image alt text, checkbox values, and JSON-derived mail copy. Visitor-entered names and messages are never interpreted as HTML. Existing layout and global `.content-copy` styles handle the formatted text. Introducing HTML rendering requires a new build once; subsequent formatting edits in the deployed JSON appear on the next page load without changing the JSON schema.

Each item in `section_4.ydelser` has a short `tekst` for the card and a separate `artikeltekst` for its article dialog. Keep `artikeltekst` as one JSON string. HTML is supported as above; existing text without block tags can still use `\n\n` between paragraphs and `\n` for a line break within a paragraph. For example, `"artikeltekst": "Første afsnit.\n\nNæste afsnit."`. For explicit HTML paragraphs or lists, use `<p>`, `<li>`, and `<br>` to control the layout. Markdown is not interpreted. Article length and paragraph count can change without altering the JSON structure. A blank or whitespace-only article uses the card's `tekst`. `section_4.laes_artikel` and `section_4.luk_artikel` control the button labels.

Clicking a service card or its “Læs artikel” button opens the corresponding article in a native modal dialog. Links from an article to another section of this page close the dialog and move focus to the destination. Long articles scroll inside the dialog while the page behind stays in place. The close button, Escape, and clicking the backdrop close it and return focus to the originating button. Rebuild once to introduce the article fields and dialog; subsequent article text edits in the deployed JSON appear on the next page load.

The article dialog has a newspaper-inspired layout with an Editorial heading and the service card's existing photograph and crop. Above 600px, text flows beside the photograph and continues underneath it; at widths up to 600px, the photograph appears above the text. The photograph remains 4:3, and the close button stays visible while long articles scroll. This layout change requires a rebuild but no JSON structure changes.

The service carousel has no previous/next buttons at any viewport width. Native horizontal touch/swipe scrolling, arrow-key scrolling when the track has focus, and Tab navigation to article buttons remain available. The unused `section_4.forrige` and `section_4.naeste` fields have been removed; rebuild when adopting this schema change. The contact form retains its separate “Tilbage” and “Næste” buttons.

Copy shown in all four pages of `Hjemmeside.pdf` has been compared with the corresponding website sections, including the insurance cards, services, and expanded insurance FAQ embedded as images. The navigation uses “Om Mig” at the user's request, overriding the PDF's “Mød Kamilla”, and retains “Lad os tage en snak”; the about section keeps “Om mig” and the existing `#moed-kamilla` anchor. The footer includes “Autoriseret klinisk diætist & personlig træner” and “Til toppen”. Insurance quotation marks follow the PDF. The expanded programme descriptions and first three FAQ answers are not shown in the PDF, so their existing copy is retained. Later requested additions, including the second client's example story, contact details, and booking placeholders, are also retained. These additions cannot be certified against the PDF. Design annotations and crossed-out copy in the PDF are not public content.

The hero has a minimum height of `100svh` and expands naturally to fit the longer introduction, programme cards, and contact link. On desktop, `public/assets/kamilla-portrait.jpg` blends into the dark forest background through a CSS oval feather mask. A responsive `<picture>` uses `public/assets/kamilla-story-intro-portrait-poster.jpg` at widths up to 760px. It remains a static image with no video playback. The separate nutrition section has been removed; programme content is retained. About-section photographs reveal slowly in sequence when they enter view and reset after leaving, replaying on re-entry. Reduced-motion visitors see the photographs immediately.

Hero text, biography text, testimonial copy, and service cards use the shared `appScrollReveal` directive. Each element fades and rises gently as it enters the viewport and resets after leaving completely. Hero elements and service cards have staggered delays. Items entering the horizontal service carousel also reveal when they become visible. Keyboard focus reveals interactive content immediately; reduced motion disables the effects. The existing testimonial chapter crossfade and about-photo sequence remain separate.

Photos and self-hosted fonts were recovered from the existing Site. The original full-length video files remain unused in `public/assets/`. The `agnes-training-{wide,portrait}.mp4` clips contain the 7.000–12.100 second cable-training scene, which the client identified as Agnes. The `client-two-training-{wide,portrait}.mp4` clips contain the 12.700–19.900 second barbell scene; that client’s identity is unconfirmed. Legacy poster filenames still use `katrine` and `karoline` from the original mockup. The section loads only the selected chapter and appropriate video format when its media area enters view, plays silently in a loop, and pauses outside the viewport or in a hidden tab. Chapter selection persists on return. There is no pause button or automatic chapter advancement. Reduced-motion visitors see the poster until they explicitly select a chapter. The hero remains a static image. The original complete Borring Coaching logo was extracted from the first PDF. The later PDF uses a white logo containing only “Borring” and “COACHING”; this variant is stored in `public/assets/borring-coaching-logo-white.png`. The original assets remain available. The browser title is “Borring Coaching – Building Dreams”, with a BC favicon. The existing font licence is retained in `public/assets/font-license.txt`.

## Contact and booking

The footer uses Kamilla's contact details from `section_7` in `indholdsguide.json`, rendered as accessible text links. The confirmed email address is `kontakt@borringcoaching.dk`; the phone number and Instagram account remain as supplied on her business card.

The hero contact link now sits below its two programme cards. It, the mobile navigation contact link, and the footer contact button lead to `/#kontaktformular`. The desktop navigation contact button and visible footer QR code have been replaced as marked in the later PDF. Both detailed programme CTAs retain their existing `https://borringcoaching.planway.com` destination, managed by `bookingUrl` in `core/config/site.config.ts`. The existing QR asset still encodes that destination and is retained, but is no longer rendered.

`section_6.kontaktformular` holds the editable four-step form text: goals, follow-up preference, an optional message, and contact details. Step 3 is not supplied in the PDF; a free-text message is the provisional interpretation. Step 1 goals and step 2 follow-up options both allow multiple choices and require at least one selection; first name, last name, valid email, and phone are required at the final step. These are the only four contact fields; country is neither collected nor submitted. The former `land`, `standardland`, and `lande` content fields have been removed; rebuild when adopting this schema change. Values persist when moving backwards. “Send henvendelse” submits all four steps as JSON directly from the browser to `https://api.web3forms.com/submit`, with the visitor's `email` as the reply-to address and a honeypot for spam prevention. It does not open a mail application. Controls are disabled while sending; errors preserve the answers and do not trigger automatic retries. A timeout after 20 seconds reports an unconfirmed submission. Only an HTTP 2xx response with `success: true` shows “Tak, din henvendelse er indsendt.” This confirms acceptance by Web3Forms, not delivery to the recipient's inbox.

The public Web3Forms key supplied by Kamilla is stored in `SITE_CONFIG.web3FormsAccessKey` in `src/app/core/config/site.config.ts`; setting it to `null` disables submission, displays the unavailable message, and makes no submission request. Kamilla has confirmed `kontakt@borringcoaching.dk` as the intended recipient, matching `section_7.email`. The actual recipient is controlled by the key's verified address at Web3Forms and still needs to be checked against that address; it cannot be verified from the local code and has not been tested with a real email. Editing `section_7.email` alone changes the website's contact links, not the Web3Forms recipient. Keep the public key in the TypeScript configuration, outside the content JSON, and rebuild after changing it.

Submission labels and messages remain in `section_6.kontaktformular`, including `send`, `sender`, `indsendt`, `afsendelse_fejl`, `afsendelse_ukendt`, `email_info`, and `email_mangler`. Introducing these fields requires a rebuild so the bundled validation schema matches. Later text-only edits can be made in the deployed JSON as usual.

The latest content changes include the Building Dreams introduction, revised service and athlete-programme descriptions, all four FAQ answers, dark green insurance cards with white text, blank gallery captions, and the Performance footer label. The insurance cards use `--color-insurance: #16201b`, restoring green at Kamilla’s request after the PDF’s brown styling. Text masked in the annotated PDF is replacement/deletion markup rather than a request for irregular white boxes. The athlete copy uses the Danish spelling “lægger vi en plan”. The fourth FAQ now has three answer paragraphs. Rebuild when changing any list length; deployed JSON with a different structure falls back to the bundled copy.

The December 3 review restored the PDF copy where the content guide had reverted to older values: the hero, gallery captions, insurance note, four service cards, athlete programme, FAQs, and footer. Sporting Health Club is visible on the first and fourth service cards as well as in their articles. The three gallery captions are empty. Empty captions do not reserve space; the three photo cards have an even narrow frame (0.5rem on desktop, 0.35rem on mobile), following the later request to remove their extra white bottom area. Image dimensions and crops remain unchanged. The fourth FAQ again has three answer paragraphs; rebuild when adopting this correction, as a file with the former two-paragraph structure is rejected by validation. Later agreed functionality and design choices remain in place.

The new form schema and design changes are local. The page-by-page review of the later PDF is recorded in `docs/pdf-change-verification.json`; `docs/pdf-copy-reference.json` remains the historical reference for the original PDF and is superseded where the later request differs.

The Trustpilot button links to `https://www.trustpilot.com/review/borringcoaching.dk` in a new tab, using `reviewsUrl` in `site.config.ts`. It has a white background, green border and focus outline. The small caption “flere anmeldelser” from `section_3.trustpilot_tekst` sits separately above and outside the button. The button remains 272 × 70 px with its original internal padding, and the official Trustpilot logo remains 144 × 36 px. `section_3.knap` provides the logo's alt text and the button's accessible name, currently “Trustpilot”; the caption is its accessible description through `aria-describedby`. The logo path comes from `section_3.trustpilot_logo`; introducing the caption or logo field requires a rebuild. The unchanged SVG in `public/assets/trustpilot-logo.svg` comes from `https://cdn.trustpilot.net/brand-assets/4.1.0/logo-black.svg`. It shows the brand logo without a TrustScore or rating. The later PDF marks a future embedded Trustpilot carousel below the client stories; that separate integration remains pending.

The Trustpilot button and its caption are centered on the page at widths up to 760px. Above 760px, they retain their existing placement at the left of the testimonial copy. Button and logo dimensions remain unchanged.

## Validation

The December 3, 2026 review of all seven pages of `SENESTE.pdf` is recorded in `docs/pdf-latest-verification.json`. The title remains “Borring Coaching – Building Dreams”. The favicon now uses the user's brown overlapping serif BC monogram on a pale cream background, cropped into the shared source `public/assets/favicon-bc-source.png`. `/assets/favicon-bc.svg` is a self-contained SVG wrapper embedding a 256px PNG from that source, not a traced vector or font rendering; `/assets/favicon-bc-32.png` and `/favicon.ico` (16, 32, and 48px) use the same artwork. The unused legacy `public/assets/favicon.svg` also preserves that artwork. All three favicon links use cache version `bc-20261202`; keep the formats consistent when updating the icon. The image-edit prompt is recorded in `docs/favicon-edit.txt`. The local preview may need restarting after new asset files are added.

The page-by-page PDF text reference is saved in `docs/pdf-copy-reference.json`. The November 23, 2026 review compared its 64 text blocks against the rendered website at 320, 360, 390, 412, 768, 820, 1024, 1366, and 1920 px. All matched after normalizing layout whitespace and excluding screen-reader hints and decoration. Visible capitalization, navigation, the footer return link, and horizontal overflow were also checked. The reference explicitly lists content not supplied by the PDF.

```sh
npm run typecheck
npm run build
npx playwright install chromium
npm test
```

If Google Chrome is already installed, run `PLAYWRIGHT_BROWSER_CHANNEL=chrome npm test` to use it without downloading Chromium. Browser tests cover desktop/mobile content, navigation, overflow, assets, responsive hero images with no initial video requests, FAQ deep links and repeated links, programme booking links, contact-form navigation, form validation and submission behavior, photo reveal/reset and reduced-motion behavior, lazy testimonial videos and chapter switching, the Trustpilot review link, service scrolling, and service article dialogs. `tests/service-articles.spec.ts` covers article content from JSON, closing and keyboard focus, and long-text layout. `tests/content-html.spec.ts` covers HTML formatting across sections, links and lists, sanitization, plain accessible labels and mail copy, and preservation of visitor-entered text. Playwright starts the local server automatically if one is not running. Set `PLAYWRIGHT_PORT=4300` to use a separate preview while the normal development server is in use, for example `PLAYWRIGHT_PORT=4300 PLAYWRIGHT_BROWSER_CHANNEL=chrome npm test`.

Contact-form browser tests mock Web3Forms requests; they must not send real mail. Check both the unconfigured (`null`) state, which makes no request, and the configured state, including all four steps in the payload, pending controls, success, rejection, and uncertain results. When the main configuration has no key, use a temporary test copy with a fake key to exercise submission without changing the working configuration. A live test email requires prior agreement and is separate from the mocked browser checks.

`npm run format` formats the source and browser tests. `npm run test:ui` opens Playwright’s interactive runner.

## Static hosting

The production output is `dist/kamilla-borring/browser/`. Serve it over HTTP and configure your host to fall back to `index.html` for application routes. Assets currently use root-relative URLs, so deploy at the domain root. The confirmed production homepage is `https://borringcoaching.dk/`, now used by the local canonical and `og:url` metadata in `src/index.html`. This metadata change does not publish the site or configure DNS.

This task changes local files only. It does not publish or modify the existing ChatGPT Site.
