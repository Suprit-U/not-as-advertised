import arrival0101 from "../../content/levels/arrival-01-01.json";
import arrival0102 from "../../content/levels/arrival-01-02.json";
import buffet0101 from "../../content/levels/buffet-01-01.json";
import greybox01 from "../../content/levels/greybox-01.json";
import penthouse0101 from "../../content/levels/penthouse-01-01.json";
import pool0101 from "../../content/levels/pool-01-01.json";
import pool0102 from "../../content/levels/pool-01-02.json";
import roof0101 from "../../content/levels/roof-01-01.json";
import spa0101 from "../../content/levels/spa-01-01.json";
import { SLICE_MANIFEST } from "../../content/levels/manifest";
import { parseLevel, validateManifest, type LoadedLevel } from "./loader";

const rooms: Record<string, unknown> = {
  "greybox-01": greybox01,
  "arrival-01-01": arrival0101,
  "arrival-01-02": arrival0102,
  "pool-01-01": pool0101,
  "pool-01-02": pool0102,
  "buffet-01-01": buffet0101,
  "spa-01-01": spa0101,
  "penthouse-01-01": penthouse0101,
  "roof-01-01": roof0101,
};

validateManifest(SLICE_MANIFEST, Object.keys(rooms));

export const roomIds = Object.keys(rooms);

export interface RoomListing {
  id: string;
  title: string;
  par: number;
  trapIds: string[];
}

export function loadRoom(id: string): LoadedLevel {
  const raw = rooms[id] ?? rooms["greybox-01"];
  return parseLevel(raw);
}

export function loadSliceRoom(index: number): LoadedLevel {
  const room = SLICE_MANIFEST[index] ?? SLICE_MANIFEST[0];
  return loadRoom(room.id);
}

export function listRooms(): RoomListing[] {
  return SLICE_MANIFEST.map((room) => {
    const level = loadRoom(room.id);
    return {
      id: room.id,
      title: room.title,
      par: room.par,
      trapIds: level.traps.map((trap) => trap.id),
    };
  });
}

function validateCampaign(): void {
  for (const room of SLICE_MANIFEST) {
    const level = loadRoom(room.id);
    if (level.data.id !== room.id) {
      throw new Error(`Manifest id ${room.id} does not match level id ${level.data.id}.`);
    }
    if (level.data.title !== room.title || level.data.par !== room.par) {
      throw new Error(`Manifest metadata does not match level ${room.id}.`);
    }
  }
}

// Parse every campaign room at module load so a malformed room fails dev and
// the built game immediately, not only when the player reaches it.
validateCampaign();
