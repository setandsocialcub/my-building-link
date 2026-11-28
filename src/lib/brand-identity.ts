/** Public platform identity. Technical identifiers and tenant names stay stable. */
export const PLATFORM_NAME = "CIVIQUE";
export const PLATFORM_DESCRIPTION =
  "Residential living, connected through community, hospitality and intentional experiences.";
export const PLATFORM_COLORS = {
  primary: "#173B2C",
  background: "#EDE8DE",
  secondary: "#A49A88",
  accent: "#B18B61",
} as const;

/** Retired platform defaults are not intentional property customizations. */
export function publicBrandName(value: string | null | undefined): string {
  const name = value?.trim();
  return !name || /^(oonah(?:\.life)?|residence)$/i.test(name) ? PLATFORM_NAME : name;
}

export function pageMetadata(title: string, description: string) {
  const fullTitle = `${title} — ${PLATFORM_NAME}`;
  return {
    meta: [
      { title: fullTitle },
      { name: "description", content: description },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  };
}