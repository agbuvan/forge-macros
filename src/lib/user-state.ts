import { sql } from "@/lib/db";
import { createInitialState } from "@/lib/storage";
import { DEFAULT_PROFILE, type AppState } from "@/lib/types";

export async function ensureUser(input: {
  id: string;
  email?: string | null;
  name?: string | null;
  image?: string | null;
}): Promise<void> {
  await sql(
    `insert into forge_users (id, email, name, image)
     values ($1, $2, $3, $4)
     on conflict (id) do update set
       email = coalesce(excluded.email, forge_users.email),
       name = coalesce(excluded.name, forge_users.name),
       image = coalesce(excluded.image, forge_users.image),
       updated_at = now()`,
    [input.id, input.email ?? null, input.name ?? null, input.image ?? null],
  );
}

function normalizeState(raw: unknown): AppState {
  const parsed = (raw ?? {}) as Partial<AppState>;
  return {
    ...createInitialState(),
    ...parsed,
    profile: { ...DEFAULT_PROFILE, ...(parsed.profile ?? {}) },
    diary: Array.isArray(parsed.diary) ? parsed.diary : [],
    weights: Array.isArray(parsed.weights) ? parsed.weights : [],
    customFoods: Array.isArray(parsed.customFoods) ? parsed.customFoods : [],
    recipes: Array.isArray(parsed.recipes) ? parsed.recipes : [],
    favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
  };
}

export async function loadUserState(userId: string): Promise<AppState> {
  await ensureUser({ id: userId });
  const rows = await sql<{ state: AppState }>(
    "select state from forge_state where user_id = $1",
    [userId],
  );
  if (rows.length === 0) return createInitialState();
  return normalizeState(rows[0].state);
}

export async function saveUserState(
  userId: string,
  state: AppState,
): Promise<void> {
  await ensureUser({ id: userId });
  await sql(
    `insert into forge_state (user_id, state, updated_at)
     values ($1, $2::jsonb, now())
     on conflict (user_id) do update set
       state = excluded.state,
       updated_at = now()`,
    [userId, JSON.stringify(state)],
  );
}
