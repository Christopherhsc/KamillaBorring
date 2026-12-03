import { WEBSITE_CONTENT } from '../../../../core/config/website-content';

const STORY_MEDIA = [
  {
    placeholder: false,
    video: '/assets/agnes-training',
    description: 'Agnes træner med kabler i træningscenteret.',
  },
  {
    // Temporary example metadata remains separate from the editable client copy.
    placeholder: true,
    video: '/assets/client-two-training',
    description: 'En klient træner med en vægtstang i træningscenteret.',
  },
] as const;

export const CLIENT_STORIES = WEBSITE_CONTENT.section_3.klienter.map((story, index) => ({
  name: story.navn,
  quote: story.tekst,
  posterWide: story.billede,
  posterPortrait: story.billede_mobil,
  placeholder: STORY_MEDIA[index]?.placeholder ?? false,
  video: STORY_MEDIA[index]?.video ?? '',
  description: STORY_MEDIA[index]?.description ?? story.navn,
}));
