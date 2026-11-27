import arrival0101 from "../../content/levels/arrival-01-01.json";
import greybox01 from "../../content/levels/greybox-01.json";
import pool0102 from "../../content/levels/pool-01-02.json";
import { parseLevel, type LoadedLevel } from "./loader";

const rooms: Record<string, unknown> = {
  "greybox-01": greybox01,
  "arrival-01-01": arrival0101,
  "pool-01-02": pool0102,
};

export const roomIds = Object.keys(rooms);

export function loadRoom(id: string): LoadedLevel {
  const raw = rooms[id] ?? rooms["greybox-01"];
  return parseLevel(raw);
}
