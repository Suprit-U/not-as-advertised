export interface SliceRoom {
  id: string;
  title: string;
  par: number;
}

export const SLICE_MANIFEST: readonly SliceRoom[] = [
  { id: "arrival-01-01", title: "Welcome Amenities", par: 20 },
  { id: "arrival-01-02", title: "Poolside", par: 25 },
  { id: "pool-01-01", title: "Infinity Pool", par: 30 },
  { id: "pool-01-02", title: "Room with a View", par: 30 },
  { id: "buffet-01-01", title: "Complimentary Breakfast", par: 35 },
  { id: "spa-01-01", title: "The Fine Print", par: 30 },
  { id: "penthouse-01-01", title: "Do Not Disturb", par: 35 },
  { id: "roof-01-01", title: "The Renovation", par: 45 },
];
