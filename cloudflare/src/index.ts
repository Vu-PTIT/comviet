import {
  findSession,
  getDraft,
  getMeal,
  listMeals,
  loadDishes,
  loadPresets,
  newSession,
  saveDraft,
  saveMeal,
} from "./db";
import { parseDraft, parseMeal, validateMeal } from "./validation";

const SESSION_COOKIE = "comviet_session";
const MAX_JSON_BYTES = 1024 * 1024;
const MALFORMED_MEAL_ERROR = "Dữ liệu mâm không hợp lệ.";

function jsonError(status: number, message: string, headers?: HeadersInit): Response {
  return Response.json({ error: message }, { status, headers });
}

function readSessionCookie(request: Request): string | null {
  const raw = request.headers.get("Cookie");
  if (!raw) return null;
  for (const part of raw.split(";")) {
    const trimmed = part.trim();
    if (trimmed.startsWith(`${SESSION_COOKIE}=`)) {
      return trimmed.slice(SESSION_COOKIE.length + 1);
    }
  }
  return null;
}

function buildSessionCookie(id: string, isHttps: boolean): string {
  const parts = [
    `${SESSION_COOKIE}=${id}`,
    "HttpOnly",
    "SameSite=Lax",
    "Path=/api",
    "Max-Age=31536000",
  ];
  if (isHttps) parts.push("Secure");
  return parts.join("; ");
}

async function readBoundedJson(request: Request): Promise<unknown> {
  const contentLength = request.headers.get("Content-Length");
  if (contentLength && Number(contentLength) > MAX_JSON_BYTES) {
    throw new PayloadTooLargeError();
  }
  if (!request.body) {
    throw new MalformedJsonError();
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_JSON_BYTES) {
      await reader.cancel();
      throw new PayloadTooLargeError();
    }
    chunks.push(value);
  }

  const combined = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    return JSON.parse(new TextDecoder().decode(combined));
  } catch {
    throw new MalformedJsonError();
  }
}

class MalformedJsonError extends Error {}
class PayloadTooLargeError extends Error {}

async function attachSession(
  request: Request,
  env: Env,
  handler: (sessionId: string) => Promise<Response>,
): Promise<Response> {
  const existingCookie = readSessionCookie(request);
  const existing = existingCookie ? await findSession(env.DB, existingCookie) : null;
  let newCookieHeader: string | null = null;
  let sessionId = existing;

  if (!sessionId) {
    sessionId = await newSession(env.DB);
    const isHttps = new URL(request.url).protocol === "https:";
    newCookieHeader = buildSessionCookie(sessionId, isHttps);
  }

  const inner = await handler(sessionId);
  const headers = new Headers(inner.headers);
  headers.set("Cache-Control", "private, no-store");
  if (newCookieHeader) {
    headers.set("Set-Cookie", newCookieHeader);
  }
  return new Response(inner.body, {
    status: inner.status,
    statusText: inner.statusText,
    headers,
  });
}

async function handleApi(request: Request, env: Env, url: URL): Promise<Response> {
  const { pathname } = url;
  const method = request.method.toUpperCase();

  if (pathname === "/health" && method === "GET") {
    return Response.json({ status: "ok" });
  }

  if (pathname === "/api/catalog" && method === "GET") {
    const catalog = await loadDishes(env.DB);
    return Response.json(catalog.dishes);
  }

  if (pathname === "/api/presets" && method === "GET") {
    const presets = await loadPresets(env.DB);
    return Response.json(presets);
  }

  if (pathname === "/api/draft") {
    if (method === "GET") {
      return attachSession(request, env, async (sid) => {
        const draft = await getDraft(env.DB, sid);
        return Response.json(draft);
      });
    }

    if (method === "PUT") {
      return attachSession(request, env, async (sid) => {
        let raw: unknown;
        try {
          raw = await readBoundedJson(request);
        } catch (err) {
          if (err instanceof PayloadTooLargeError) {
            return jsonError(413, MALFORMED_MEAL_ERROR);
          }
          return jsonError(422, MALFORMED_MEAL_ERROR);
        }

        const draft = parseDraft(raw);
        if (!draft) return jsonError(422, MALFORMED_MEAL_ERROR);
        if (!draft.meal) return jsonError(422, "Thiếu bản nháp.");

        const catalog = await loadDishes(env.DB);
        const validationError = validateMeal(draft.meal, catalog);
        if (validationError) return jsonError(422, validationError);

        const body = JSON.stringify(draft.meal);
        const nextVersion = await saveDraft(env.DB, sid, draft.version, body);
        if (nextVersion !== null) {
          return Response.json({ version: nextVersion, meal: draft.meal });
        }

        const latest = await getDraft(env.DB, sid);
        return Response.json(latest, { status: 409 });
      });
    }

    return jsonError(405, "Phương thức không hợp lệ.");
  }

  if (pathname === "/api/meals") {
    if (method === "GET") {
      return attachSession(request, env, async (sid) => {
        const meals = await listMeals(env.DB, sid);
        return Response.json(meals);
      });
    }

    if (method === "POST") {
      return attachSession(request, env, async (sid) => {
        let raw: unknown;
        try {
          raw = await readBoundedJson(request);
        } catch (err) {
          if (err instanceof PayloadTooLargeError) {
            return jsonError(413, MALFORMED_MEAL_ERROR);
          }
          return jsonError(422, MALFORMED_MEAL_ERROR);
        }

        const meal = parseMeal(raw);
        if (!meal) return jsonError(422, MALFORMED_MEAL_ERROR);

        const catalog = await loadDishes(env.DB);
        const validationError = validateMeal(meal, catalog);
        if (validationError) return jsonError(422, validationError);

        await saveMeal(env.DB, sid, meal.id, JSON.stringify(meal));
        const saved = await getMeal(env.DB, sid, meal.id);
        if (!saved) return jsonError(404, "Không tìm thấy mâm.");
        return Response.json(saved);
      });
    }

    return jsonError(405, "Phương thức không hợp lệ.");
  }

  if (pathname.startsWith("/api/meals/")) {
    const mealId = decodeURIComponent(pathname.slice("/api/meals/".length));
    if (mealId && !mealId.includes("/") && method === "GET") {
      return attachSession(request, env, async (sid) => {
        const found = await getMeal(env.DB, sid, mealId);
        if (!found) return jsonError(404, "Không tìm thấy mâm.");
        return Response.json(found);
      });
    }
  }

  if (pathname.startsWith("/api/")) {
    return jsonError(404, "Không tìm thấy đường dẫn.");
  }

  return env.ASSETS.fetch(request);
}

export default {
  async fetch(request: Request, env: Env, _ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    try {
      return await handleApi(request, env, url);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(
        JSON.stringify({
          message: "unhandled api error",
          method: request.method,
          path: url.pathname,
          error: message,
        }),
      );
      return jsonError(500, "Không thể truy cập dữ liệu mâm.");
    }
  },
} satisfies ExportedHandler<Env>;
