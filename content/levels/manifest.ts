export interface SliceRoom {
  id: string;
  title: string;
  par: number;
}

export const SLICE_MANIFEST: readonly SliceRoom[] = [
  { id: "arrival-01-01", title: "Welcome Amenities", par: 20 },
  { id: "arrival-01-02", title: "Poolside", par: 25 },
  { id: "pool-01-02", title: "Room with a View", par: 30 },
];
