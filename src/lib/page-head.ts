/** Title, description and link-preview image for one page. */
export function pageHead(title: string, description: string) {
  const full =
    title === "Abanaziri Ministry"
      ? `${title} · Yarrabilba, Queensland`
      : `${title} · Abanaziri Ministry`;
  return {
    meta: [
      { title: full },
      { name: "description", content: description },
      { property: "og:title", content: full },
      { property: "og:description", content: description },
      { property: "og:image", content: "/brand/og.png" },
      { name: "twitter:image", content: "/brand/og.png" },
    ],
  };
}
