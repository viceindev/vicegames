export function resolveRadioGroupTargetIndex(
  key: string,
  currentIndex: number,
  totalItems: number,
): number | null {
  if (totalItems <= 0 || currentIndex < 0 || currentIndex >= totalItems) {
    return null;
  }

  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return (currentIndex + 1) % totalItems;
    case 'ArrowLeft':
    case 'ArrowUp':
      return (currentIndex - 1 + totalItems) % totalItems;
    case 'Home':
      return 0;
    case 'End':
      return totalItems - 1;
    default:
      return null;
  }
}

export function resolveRovingTabIndex(
  itemIndex: number,
  selectedIndex: number,
): 0 | -1 {
  const activeIndex = selectedIndex >= 0 ? selectedIndex : 0;
  return itemIndex === activeIndex ? 0 : -1;
}
