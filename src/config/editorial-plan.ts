/**
 * Planned editorial guide slugs linked from the two tool pages once published.
 * RelatedGuides only renders links for slugs that currently exist as public
 * articles in MongoDB (published, or scheduled with publishAt <= now).
 */
export const FOOD_PLANNED_GUIDE_SLUGS: string[] = [
  "how-to-read-food-ingredient-labels",
  "what-are-food-additives-and-e-numbers",
  "how-to-identify-common-food-allergens",
  "understanding-nutri-score",
  "understanding-nova-groups",
];

export const GAME_PLANNED_GUIDE_SLUGS: string[] = [
  "how-to-find-cheap-pc-games",
  "best-ways-to-compare-pc-game-prices",
  "how-game-deal-ratings-work",
  "how-to-find-historical-lowest-game-prices",
  "pc-game-buying-guides",
];
