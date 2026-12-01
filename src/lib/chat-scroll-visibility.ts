export function isChatScrollVisible(scrollY: number, documentHeight: number, viewportHeight: number) {
  const scrollable = documentHeight - viewportHeight;
  return scrollable > 0 && scrollY / scrollable >= 0.15;
}
