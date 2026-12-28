/**
 * Central site contact + social links.
 *
 * TODO: Replace the placeholder social URLs below with the real
 * medvade account URLs. The footer reads everything from here,
 * so updating this one file updates the whole site.
 */
export const SITE_CONTACT = {
  email: "abodysaif2005@gmail.com",
  phoneDisplay: "+201203298818",
  phoneHref: "tel:+201203298818",
} as const;

export const SOCIAL_LINKS = [
  {
    id: "facebook",
    label: "Facebook",
    // TODO: replace with the real medvade Facebook page URL.
    href: "https://www.facebook.com/medvade",
  },
  {
    id: "telegram",
    label: "Telegram",
    // TODO: replace with the real medvade Telegram channel/group URL.
    href: "https://t.me/medvade",
  },
  {
    id: "instagram",
    label: "Instagram",
    // TODO: replace with the real medvade Instagram profile URL.
    href: "https://www.instagram.com/medvade",
  },
  {
    id: "tiktok",
    label: "TikTok",
    // TODO: replace with the real medvade TikTok profile URL.
    href: "https://www.tiktok.com/@medvade",
  },
] as const;

export type SocialLinkId = (typeof SOCIAL_LINKS)[number]["id"];
