export const CATEGORY_ICONS = [
  // Money & Finance
  'wallet', 'cash', 'card', 'trending-up', 'trending-down', 'bar-chart',
  // Food & Drink
  'restaurant', 'fast-food', 'cafe', 'beer', 'pizza', 'nutrition',
  // Transport
  'car', 'bus', 'airplane', 'bicycle', 'boat', 'train',
  // Home & Life
  'home', 'bed', 'construct', 'flash', 'water', 'leaf',
  // Shopping & Leisure
  'bag', 'shirt', 'gift', 'film', 'game-controller', 'musical-notes',
  // Health & Education
  'heart', 'fitness', 'medkit', 'book', 'laptop', 'school',
  // General
  'star', 'globe', 'people', 'paw', 'umbrella', 'ellipsis-horizontal',
] as const;

export type CategoryIconName = typeof CATEGORY_ICONS[number];
