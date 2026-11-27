import arrival0101 from "../../content/levels/arrival-01-01.json";
import arrival0102 from "../../content/levels/arrival-01-02.json";
import greybox01 from "../../content/levels/greybox-01.json";
import pool0102 from "../../content/levels/pool-01-02.json";
import { SLICE_MANIFEST } from "../../content/levels/manifest";
import { parseLevel, validateManifest, type LoadedLevel } from "./loader";

const rooms: Record<string, unknown> = {
  "greybox-01": greybox01,
  "arrival-01-01": arrival0101,
  "arrival-01-02": arrival0102,
  "pool-01-02": pool0102,
};

validateManifest(SLICE_MANIFEST, Object.keys(rooms));

export const roomIds = Object.keys(rooms);

export function loadRoom(id: string): LoadedLevel {
  const raw = rooms[id] ?? rooms["greybox-01"];
  return parseLevel(raw);
}

export function loadSliceRoom(index: number): LoadedLevel {
  const room = SLICE_MANIFEST[index] ?? SLICE_MANIFEST[0];
  return loadRoom(room.id);
}
