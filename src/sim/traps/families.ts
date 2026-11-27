export const TRAP_FAMILIES = [
  "photo-floor",
  "infinity-pool",
  "five-star-door",
  "breakfast",
  "fine-print",
  "unphotographed",
  "management-reprint",
] as const;

export type TrapFamily = (typeof TRAP_FAMILIES)[number];

export const TRAP_FAMILY_LABELS: Record<TrapFamily, string> = {
  "photo-floor": "Photo Floor",
  "infinity-pool": "Infinity Pool",
  "five-star-door": "Five-Star Door",
  breakfast: "Complimentary Breakfast",
  "fine-print": "Fine Print",
  unphotographed: "Unphotographed",
  "management-reprint": "Management Reprint",
};
