export type RoomZone = "arrival" | "pool" | "buffet" | "spa" | "penthouse" | "roof";

export interface SliceRoom {
  id: string;
  title: string;
  par: number;
  zone: RoomZone;
}

export const SLICE_MANIFEST: readonly SliceRoom[] = [
  { id: "arrival-01-01", title: "Welcome Amenities", par: 20, zone: "arrival" },
  { id: "arrival-01-02", title: "Poolside", par: 25, zone: "arrival" },
  { id: "pool-01-01", title: "Infinity Pool", par: 30, zone: "pool" },
  { id: "pool-01-02", title: "Room with a View", par: 30, zone: "pool" },
  { id: "buffet-01-01", title: "Complimentary Breakfast", par: 35, zone: "buffet" },
  { id: "spa-01-01", title: "The Fine Print", par: 30, zone: "spa" },
  { id: "penthouse-01-01", title: "Do Not Disturb", par: 35, zone: "penthouse" },
  { id: "roof-01-01", title: "The Renovation", par: 45, zone: "roof" },
];
