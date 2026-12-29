import { createClient } from "npm:@supabase/supabase-js@2";


// ==========================================
// CONFIGURATION
// ==========================================

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Expose-Headers": "Retry-After"
};

const SEARCH_CACHE_MINUTES = 15;

const USER_REQUEST_LIMIT = 30;
const USER_WINDOW_SECONDS = 60;

const IGDB_REQUEST_LIMIT = 3;
const IGDB_WINDOW_SECONDS = 1;

const CACHE_CLEANUP_INTERVAL = 5 * 60 * 1000;


// ==========================================
// ENVIRONMENT VARIABLES
// ==========================================

const clientId = Deno.env.get("IGDB_CLIENT_ID");
const clientSecret = Deno.env.get("IGDB_CLIENT_SECRET");

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;

const supabaseKey =
  Deno.env.get("SUPABASE_ANON_KEY") ??
  JSON.parse(
    Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") ?? "{}"
  ).default;

const supabaseAdminKey =
  JSON.parse(
    Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}"
  ).default ??
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");


// ==========================================
// SUPABASE CLIENTS
// ==========================================

const supabase = createClient(
  supabaseUrl,
  supabaseKey,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  }
);

const supabaseAdmin = createClient(
  supabaseUrl,
  supabaseAdminKey,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  }
);


// ==========================================
// TOKEN CACHE
// ==========================================

let accessToken: string | null = null;
let tokenExpiresAt = 0;

let pendingToken: Promise<string> | null = null;


// ==========================================
// GAME TYPE CACHE
// ==========================================

let eligibleTypeIds: number[] = [];
let typeCacheExpiresAt = 0;

let pendingTypes: Promise<number[]> | null = null;

const eligibleTypes = new Set([
  "maingame",
  "standaloneexpansion",
  "remake",
  "remaster"
]);


// ==========================================
// TYPES AND ERRORS
// ==========================================

interface SearchGame {
  id: number;
  name: string;
  slug?: string;
  game_type?: number;
  first_release_date?: number;

  [key: string]: unknown;
}

class RateLimitError extends Error {

  constructor(
    message: string,
    public retryAfter: number
  ) {
    super(message);
    this.name = "RateLimitError";
  }

}


// ==========================================
// JSON RESPONSE HELPER
// ==========================================

function jsonResponse(
  body: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {}
): Response {

  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      ...extraHeaders,
      "Content-Type": "application/json",
      "Cache-Control": "no-store"
    }
  });

}


// ==========================================
// DATABASE RATE LIMITING
// ==========================================

async function consumeRateLimit(
  rateKey: string,
  maxRequests: number,
  windowSeconds: number
): Promise<boolean> {

  const { data, error } =
    await supabaseAdmin.rpc(
      "consume_api_rate_limit",
      {
        p_rate_key: rateKey,
        p_max_requests: maxRequests,
        p_window_seconds: windowSeconds
      }
    );

  if (error) {

    throw new Error(
      `Rate limit database error: ${error.message}`
    );

  }

  return data === true;

}


// ==========================================
// TWITCH OAUTH AUTHENTICATION
// ==========================================

async function requestAccessToken(): Promise<string> {

  if (!clientId || !clientSecret) {
    throw new Error("Missing IGDB credentials.");
  }

  const response = await fetch(
    "https://id.twitch.tv/oauth2/token",
    {
      method: "POST",

      headers: {
        "Content-Type":
          "application/x-www-form-urlencoded"
      },

      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: "client_credentials"
      }),

      signal: AbortSignal.timeout(10000)
    }
  );

  if (!response.ok) {

    throw new Error(
      `Twitch authentication failed: ${response.status}`
    );

  }

  const data = await response.json();

  if (
    typeof data.access_token !== "string" ||
    !data.access_token ||
    typeof data.expires_in !== "number"
  ) {
    throw new Error("Invalid Twitch token response.");
  }

  accessToken = data.access_token;

  tokenExpiresAt =
    Date.now() + data.expires_in * 1000;

  return accessToken!;

}


// ==========================================
// REUSE EXISTING ACCESS TOKEN
// ==========================================

async function getAccessToken(): Promise<string> {

  if (
    accessToken &&
    Date.now() < tokenExpiresAt - 60000
  ) {
    return accessToken;
  }

  if (!pendingToken) {

    pendingToken = requestAccessToken()
      .finally(() => {
        pendingToken = null;
      });

  }

  return await pendingToken;

}


// ==========================================
// IGDB REQUEST HELPER
// ==========================================

async function igdbRequest(
  endpoint: string,
  query: string
) {

  for (let attempt = 0; attempt < 2; attempt++) {

    const token = await getAccessToken();

    // Count every outgoing IGDB request,
    // including retries and game type requests.

    const allowed = await consumeRateLimit(
      "igdb:global",
      IGDB_REQUEST_LIMIT,
      IGDB_WINDOW_SECONDS
    );

    if (!allowed) {

      throw new RateLimitError(
        "Game search is busy. Please try again shortly.",
        IGDB_WINDOW_SECONDS
      );

    }

    const response = await fetch(
      `https://api.igdb.com/v4/${endpoint}`,
      {
        method: "POST",

        headers: {
          "Client-ID": clientId!,
          "Authorization": `Bearer ${token}`,
          "Accept": "application/json",
          "Content-Type": "text/plain"
        },

        body: query,

        signal: AbortSignal.timeout(10000)
      }
    );


    // Handle upstream rate limiting

    if (response.status === 429) {

      const retryAfter =
        Number(response.headers.get("Retry-After"));

      throw new RateLimitError(
        "IGDB is temporarily busy. Please try again shortly.",
        Number.isFinite(retryAfter) && retryAfter > 0
          ? Math.ceil(retryAfter)
          : 2
      );

    }


    // Retry once with a refreshed token

    if (response.status === 401 && attempt === 0) {

      if (accessToken === token) {

        accessToken = null;
        tokenExpiresAt = 0;

      }

      continue;

    }

    if (!response.ok) {

      throw new Error(
        `IGDB request failed: ${response.status}`
      );

    }

    return await response.json();

  }

  throw new Error("IGDB authentication failed.");

}


// ==========================================
// RETRIEVE ELIGIBLE GAME TYPES
// ==========================================

async function fetchEligibleGameTypes(): Promise<number[]> {

  const gameTypes = await igdbRequest(
    "game_types",
    "fields id,type; limit 100;"
  );

  const allowed = gameTypes.filter(
    (gameType: { id: number; type: string }) => {

      const normalisedType = gameType.type
        .toLowerCase()
        .replace(/[^a-z]/g, "");

      return eligibleTypes.has(normalisedType);

    }
  );

  eligibleTypeIds = allowed.map(
    (gameType: { id: number }) => gameType.id
  );

  if (eligibleTypeIds.length === 0) {

    throw new Error(
      "No eligible IGDB game types found."
    );

  }

  typeCacheExpiresAt =
    Date.now() + 24 * 60 * 60 * 1000;

  return eligibleTypeIds;

}


async function getEligibleGameTypes(): Promise<number[]> {

  if (
    eligibleTypeIds.length > 0 &&
    Date.now() < typeCacheExpiresAt
  ) {
    return eligibleTypeIds;
  }

  if (!pendingTypes) {

    pendingTypes = fetchEligibleGameTypes()
      .finally(() => {
        pendingTypes = null;
      });

  }

  return await pendingTypes;

}


// ==========================================
// NORMALISE SEARCH TEXT
// ==========================================

function normaliseText(value: string): string {

  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

}


// ==========================================
// SEARCH RESULT CACHE
// ==========================================

async function getCachedSearch(
  searchKey: string
): Promise<SearchGame[] | null> {

  const { data, error } =
    await supabaseAdmin
      .from("igdb_search_cache")
      .select("results")
      .eq("search_key", searchKey)
      .gt("expires_at", new Date().toISOString())
      .maybeSingle();

  if (error) {

    throw new Error(
      `Search cache read failed: ${error.message}`
    );

  }

  return data
    ? data.results as SearchGame[]
    : null;

}


async function cacheSearch(
  searchKey: string,
  games: SearchGame[]
): Promise<void> {

  const now = new Date();

  const expiresAt = new Date(
    now.getTime() +
    SEARCH_CACHE_MINUTES * 60 * 1000
  );

  const { error } =
    await supabaseAdmin
      .from("igdb_search_cache")
      .upsert(
        {
          search_key: searchKey,
          results: games,
          created_at: now.toISOString(),
          expires_at: expiresAt.toISOString()
        },
        {
          onConflict: "search_key"
        }
      );

  if (error) {

    console.error(
      "Search cache write failed:",
      error.message
    );

  }

}


// ==========================================
// PERIODIC DATABASE CLEANUP
// ==========================================

let lastCacheCleanup = 0;

async function cleanupExpiredCache(): Promise<void> {

  if (
    Date.now() - lastCacheCleanup <
    CACHE_CLEANUP_INTERVAL
  ) {
    return;
  }

  lastCacheCleanup = Date.now();

  const now = new Date();

  const oldRateLimitDate = new Date(
    now.getTime() - 24 * 60 * 60 * 1000
  );

  const results = await Promise.all([

    supabaseAdmin
      .from("igdb_search_cache")
      .delete()
      .lte("expires_at", now.toISOString()),

    supabaseAdmin
      .from("api_rate_limits")
      .delete()
      .lt(
        "window_started_at",
        oldRateLimitDate.toISOString()
      )

  ]);

  for (const result of results) {

    if (result.error) {

      console.error(
        "Database cleanup failed:",
        result.error.message
      );

    }

  }

}


// ==========================================
// SEARCH RESULT ORDERING
// ==========================================

function getSearchScore(
  game: SearchGame,
  search: string
): number {

  const name = normaliseText(game.name);
  const query = normaliseText(search);

  if (name === query) {
    return 300;
  }

  if (name.startsWith(query)) {
    return 200;
  }

  if (name.includes(query)) {
    return 100;
  }

  return 0;

}


function sortSearchResults(
  games: SearchGame[],
  search: string
): SearchGame[] {

  return [...games].sort(
    (a, b) =>
      getSearchScore(b, search) -
      getSearchScore(a, search)
  );

}


// ==========================================
// MAIN EDGE FUNCTION
// ==========================================

Deno.serve(async (request) => {

  // Handle browser preflight requests

  if (request.method === "OPTIONS") {

    return new Response("ok", {
      headers: corsHeaders
    });

  }

  if (request.method !== "POST") {

    return jsonResponse(
      { error: "Method not allowed." },
      405
    );

  }

  try {

    // ======================================
    // VERIFY AUTHENTICATED USER
    // ======================================

    const authorization =
      request.headers.get("Authorization");

    if (!authorization?.startsWith("Bearer ")) {

      return jsonResponse(
        { error: "Authentication required." },
        401
      );

    }

    const userToken = authorization.slice(7);

    const {
      data: { user },
      error: authError
    } = await supabase.auth.getUser(userToken);

    if (authError || !user) {

      return jsonResponse(
        { error: "Invalid or expired session." },
        401
      );

    }


    // ======================================
    // VALIDATE SEARCH INPUT
    // ======================================

    let body;

    try {

      body = await request.json();

    } catch {

      return jsonResponse(
        { error: "Invalid request body." },
        400
      );

    }

    if (typeof body?.query !== "string") {

      return jsonResponse(
        { error: "A search query is required." },
        400
      );

    }

    const search = body.query.trim();

    if (search.length < 2 || search.length > 100) {

      return jsonResponse(
        {
          error:
            "Search must contain between 2 and 100 characters."
        },
        400
      );

    }

    if (/["\\;\x00-\x1F\x7F]/.test(search)) {

      return jsonResponse(
        { error: "Invalid search characters." },
        400
      );

    }


    // ======================================
    // PER-USER RATE LIMIT
    // ======================================

    const userAllowed = await consumeRateLimit(
      `search:user:${user.id}`,
      USER_REQUEST_LIMIT,
      USER_WINDOW_SECONDS
    );

    if (!userAllowed) {

      throw new RateLimitError(
        "Too many searches. Please try again in a minute.",
        USER_WINDOW_SECONDS
      );

    }


    // ======================================
    // PERIODIC CLEANUP
    // ======================================

    await cleanupExpiredCache();


    // ======================================
    // CHECK SEARCH CACHE
    // ======================================

    const searchKey = normaliseText(search);

    const cachedGames =
      await getCachedSearch(searchKey);

    if (cachedGames !== null) {

      return jsonResponse({
        games: cachedGames,
        cached: true
      });

    }


    // ======================================
    // RETRIEVE ALLOWED GAME TYPES
    // ======================================

    const allowedTypes =
      await getEligibleGameTypes();


    // ======================================
    // BUILD IGDB QUERY
    // ======================================

    const query = `
      search "${searchKey}";

      fields
        id,
        name,
        slug,
        summary,
        cover.image_id,
        first_release_date,
        genres.id,
        genres.name,
        platforms.id,
        platforms.name,
        involved_companies.company.id,
        involved_companies.company.name,
        involved_companies.developer,
        involved_companies.publisher,
        game_type,
        parent_game,
        version_parent;

      where
        game_type = (${allowedTypes.join(",")})
        & version_parent = null;

      limit 20;
    `;


    // ======================================
    // SEARCH IGDB
    // ======================================

    const games: SearchGame[] =
      await igdbRequest("games", query);

    if (!Array.isArray(games)) {

      throw new Error(
        "Unexpected IGDB search response."
      );

    }


    // ======================================
    // SORT SEARCH RESULTS
    // ======================================

    const sortedGames =
      sortSearchResults(games, searchKey);


    // ======================================
    // CACHE SEARCH RESULTS
    // ======================================

    await cacheSearch(
      searchKey,
      sortedGames
    );


    // ======================================
    // RETURN SEARCH RESULTS
    // ======================================

    return jsonResponse({
      games: sortedGames,
      cached: false
    });


  } catch (error) {

    if (error instanceof RateLimitError) {

      return jsonResponse(
        {
          error: error.message,
          retryAfter: error.retryAfter
        },
        429,
        {
          "Retry-After":
            String(error.retryAfter)
        }
      );

    }

    console.error(
      "Game search failed:",
      error instanceof Error
        ? error.message
        : "Unknown error"
    );

    return jsonResponse(
      {
        error:
          "Unable to retrieve games. Please try again later."
      },
      502
    );

  }

});