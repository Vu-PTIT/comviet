import type { CatalogIndex, Draft, Meal, Plate, Seasoning, Topping, Tray } from "./types";

const VALID_TRAYS = new Set<Tray>(["metal", "bamboo"]);
const VALID_SEASONINGS = new Set<Seasoning>(["oil", "onion", "chili"]);
const VALID_SEAT_COUNTS = new Set([2, 4, 6]);
const utf8Encoder = new TextEncoder();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validKey(value: unknown): value is string {
  if (typeof value !== "string") return false;
  if (value.length < 1 || value.length > 96) return false;
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    const isUpper = code >= 65 && code <= 90;
    const isLower = code >= 97 && code <= 122;
    const isDigit = code >= 48 && code <= 57;
    const isDashOrUnderscore = code === 45 || code === 95;
    if (!isUpper && !isLower && !isDigit && !isDashOrUnderscore) return false;
  }
  return true;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isNonNegativeInt(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

function parseTopping(raw: unknown): Topping | null {
  if (!isRecord(raw)) return null;
  if (!VALID_SEASONINGS.has(raw.kind as Seasoning)) return null;
  if (!isFiniteNumber(raw.x) || !isFiniteNumber(raw.z)) return null;
  return { kind: raw.kind as Seasoning, x: raw.x, z: raw.z };
}

function parsePlate(raw: unknown): Plate | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.key !== "string" || !isNonNegativeInt(raw.dish)) return null;
  if (
    !isFiniteNumber(raw.x) ||
    !isFiniteNumber(raw.z) ||
    !isFiniteNumber(raw.radius) ||
    !isFiniteNumber(raw.rotation)
  ) {
    return null;
  }
  if (!Array.isArray(raw.toppings)) return null;
  const toppings: Topping[] = [];
  for (const entry of raw.toppings) {
    const parsed = parseTopping(entry);
    if (!parsed) return null;
    toppings.push(parsed);
  }
  return {
    key: raw.key,
    dish: raw.dish,
    x: raw.x,
    z: raw.z,
    radius: raw.radius,
    rotation: raw.rotation,
    toppings,
  };
}

/** Parse and validate a Meal JSON object shape matching backend/src/domain/mod.rs. */
export function parseMeal(raw: unknown): Meal | null {
  if (!isRecord(raw)) return null;
  if (
    !isNonNegativeInt(raw.schema) ||
    typeof raw.id !== "string" ||
    !VALID_TRAYS.has(raw.tray as Tray) ||
    typeof raw.title !== "string" ||
    typeof raw.message !== "string" ||
    typeof raw.date !== "string" ||
    !Array.isArray(raw.seats) ||
    !Array.isArray(raw.plates)
  ) {
    return null;
  }

  const seats: Array<number | null> = [];
  for (const seat of raw.seats) {
    if (seat === null) {
      seats.push(null);
    } else if (isNonNegativeInt(seat)) {
      seats.push(seat);
    } else {
      return null;
    }
  }

  const plates: Plate[] = [];
  for (const entry of raw.plates) {
    const parsed = parsePlate(entry);
    if (!parsed) return null;
    plates.push(parsed);
  }

  return {
    id: raw.id,
    schema: raw.schema,
    tray: raw.tray as Tray,
    seats,
    plates,
    title: raw.title,
    message: raw.message,
    date: raw.date,
  };
}

/** Parse a Draft payload { version, meal } matching backend/src/domain/mod.rs. */
export function parseDraft(raw: unknown): Draft | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.version !== "number" || !Number.isInteger(raw.version)) return null;
  if (raw.meal === null || raw.meal === undefined) {
    return { version: raw.version, meal: null };
  }
  const meal = parseMeal(raw.meal);
  if (!meal) return null;
  return { version: raw.version, meal };
}

/** Validate a Meal against business rules and catalog matching backend/src/services/mod.rs. */
export function validateMeal(meal: Meal, catalog: CatalogIndex): string | null {
  if (
    meal.schema !== 1 ||
    !validKey(meal.id) ||
    utf8Encoder.encode(meal.date).byteLength > 64
  ) {
    return "Thông tin mâm không hợp lệ.";
  }

  if ([...meal.title].length > 32 || [...meal.message].length > 80) {
    return "Tên mâm hoặc lời mời quá dài.";
  }

  if (
    !VALID_SEAT_COUNTS.has(meal.seats.length) ||
    meal.seats.some((id) => id !== null && !catalog.byId.get(id)?.pickable)
  ) {
    return "Kiểm tra lại số chỗ ngồi và món gắp mời.";
  }

  if (meal.plates.length > 64) {
    return "Mâm có quá nhiều đĩa.";
  }

  const keys = new Set<string>();
  for (const plate of meal.plates) {
    if (!validKey(plate.key) || keys.has(plate.key) || !catalog.byId.has(plate.dish)) {
      return "Mã món hoặc mã đĩa không hợp lệ.";
    }
    keys.add(plate.key);

    if (
      plate.radius < 0.06 ||
      plate.radius > 0.30 ||
      Math.hypot(plate.x, plate.z) + plate.radius > 1.00001
    ) {
      return "Đĩa vượt khỏi mâm hoặc có kích thước không hợp lệ.";
    }

    if (
      plate.toppings.length > 80 ||
      plate.toppings.some((t) => Math.hypot(t.x, t.z) > 1.00001)
    ) {
      return "Lượng hoặc vị trí gia vị không hợp lệ.";
    }
  }

  return null;
}
