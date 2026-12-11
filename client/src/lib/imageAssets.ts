const variants: Record<string, [string, string]> = {
  "sri-lankan": [
    "/images/sri-lankan-480.webp",
    "/images/sri-lankan-960.webp",
  ],
  nepalese: [
    "/images/nepalese-480.webp",
    "/images/nepalese-960.webp",
  ],
  filipino: [
    "/images/filipino-480.webp",
    "/images/filipino-960.webp",
  ],
  chinese: [
    "/images/chinese-480.webp",
    "/images/chinese-960.webp",
  ],
  other: [
    "/images/other-480.webp",
    "/images/other-960.webp",
  ],
};
export function responsiveSources(category: string): string | undefined {
  const pair = variants[category];
  return pair ? `${pair[0]} 480w, ${pair[1]} 960w` : undefined;
}
