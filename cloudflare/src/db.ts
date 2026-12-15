import type { CatalogIndex, Dish, Draft, Meal, Preset } from "./types";

type CatalogRow = { body: string };
type SessionRow = { id: string };
type DraftRow = { version: number; draft: string | null };
type VersionRow = { version: number };

export async function loadDishes(db: D1Database): Promise<CatalogIndex> {
  const { results } = await db
    .prepare("SELECT body FROM catalog WHERE kind = 'dish' ORDER BY id")
    .all<CatalogRow>();
  const dishes = results.map((row) => JSON.parse(row.body) as Dish);
  const byId = new Map<number, Dish>(dishes.map((dish) => [dish.id, dish]));
  return { dishes, byId };
}

export async function loadPresets(db: D1Database): Promise<Preset[]> {
  const { results } = await db
    .prepare("SELECT body FROM catalog WHERE kind = 'preset' ORDER BY id")
    .all<CatalogRow>();
  return results.map((row) => JSON.parse(row.body) as Preset);
}

export async function findSession(db: D1Database, id: string): Promise<string | null> {
  const row = await db
    .prepare("SELECT id FROM sessions WHERE id = ?")
    .bind(id)
    .first<SessionRow>();
  return row ? row.id : null;
}

export async function newSession(db: D1Database): Promise<string> {
  const id = crypto.randomUUID();
  await db.prepare("INSERT INTO sessions (id) VALUES (?)").bind(id).run();
  return id;
}

export async function getDraft(db: D1Database, sessionId: string): Promise<Draft> {
  const row = await db
    .prepare("SELECT version, draft FROM sessions WHERE id = ?")
    .bind(sessionId)
    .first<DraftRow>();
  if (!row) {
    throw new Error(`Missing session ${sessionId}`);
  }
  return {
    version: row.version,
    meal: row.draft ? (JSON.parse(row.draft) as Meal) : null,
  };
}

export async function saveDraft(
  db: D1Database,
  sessionId: string,
  version: number,
  body: string,
): Promise<number | null> {
  const row = await db
    .prepare(
      "UPDATE sessions SET version = version + 1, draft = ? WHERE id = ? AND version = ? RETURNING version",
    )
    .bind(body, sessionId, version)
    .first<VersionRow>();
  return row ? row.version : null;
}

export async function listMeals(db: D1Database, sessionId: string): Promise<Meal[]> {
  const { results } = await db
    .prepare("SELECT body FROM meals WHERE session_id = ? ORDER BY rowid DESC")
    .bind(sessionId)
    .all<CatalogRow>();
  return results.map((row) => JSON.parse(row.body) as Meal);
}

export async function getMeal(
  db: D1Database,
  sessionId: string,
  mealId: string,
): Promise<Meal | null> {
  const row = await db
    .prepare("SELECT body FROM meals WHERE session_id = ? AND meal_id = ?")
    .bind(sessionId, mealId)
    .first<CatalogRow>();
  return row ? (JSON.parse(row.body) as Meal) : null;
}

export async function saveMeal(
  db: D1Database,
  sessionId: string,
  mealId: string,
  body: string,
): Promise<void> {
  await db
    .prepare(
      "INSERT INTO meals (session_id, meal_id, body) VALUES (?, ?, ?) ON CONFLICT (session_id, meal_id) DO NOTHING",
    )
    .bind(sessionId, mealId, body)
    .run();
}
