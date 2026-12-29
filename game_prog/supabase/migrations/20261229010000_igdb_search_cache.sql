BEGIN;


-- ==========================================
-- IGDB SEARCH CACHE
-- ==========================================

CREATE TABLE public.igdb_search_cache (

    search_key text PRIMARY KEY,

    results jsonb NOT NULL,

    created_at timestamptz NOT NULL DEFAULT now(),

    expires_at timestamptz NOT NULL,

    CONSTRAINT igdb_cache_results_check
        CHECK (jsonb_typeof(results) = 'array')

);


CREATE INDEX igdb_search_cache_expiry_idx
ON public.igdb_search_cache (expires_at);


-- ==========================================
-- API RATE LIMITS
-- ==========================================

CREATE TABLE public.api_rate_limits (

    rate_key text PRIMARY KEY,

    request_count integer NOT NULL DEFAULT 0,

    window_started_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT api_rate_limits_count_check
        CHECK (request_count >= 0)

);


-- ==========================================
-- ENABLE ROW LEVEL SECURITY
-- ==========================================

ALTER TABLE public.igdb_search_cache
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.api_rate_limits
ENABLE ROW LEVEL SECURITY;


-- ==========================================
-- DATABASE PERMISSIONS
-- ==========================================

REVOKE ALL ON TABLE public.igdb_search_cache
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON TABLE public.api_rate_limits
FROM PUBLIC, anon, authenticated;


GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE public.igdb_search_cache
TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE public.api_rate_limits
TO service_role;


-- ==========================================
-- ATOMIC RATE LIMIT FUNCTION
-- ==========================================

CREATE FUNCTION public.consume_api_rate_limit(

    p_rate_key text,
    p_max_requests integer,
    p_window_seconds integer

)
RETURNS boolean
LANGUAGE plpgsql
SET search_path = ''
AS $$

DECLARE

    v_count integer;
    v_now timestamptz := clock_timestamp();

BEGIN

    INSERT INTO public.api_rate_limits AS limits (

        rate_key,
        request_count,
        window_started_at

    )
    VALUES (
        p_rate_key,
        1,
        v_now
    )

    ON CONFLICT (rate_key)
    DO UPDATE SET

        request_count = CASE

            WHEN limits.window_started_at
                <= v_now - make_interval(
                    secs => p_window_seconds
                )
            THEN 1

            ELSE LEAST(
                limits.request_count + 1,
                p_max_requests + 1
            )

        END,

        window_started_at = CASE

            WHEN limits.window_started_at
                <= v_now - make_interval(
                    secs => p_window_seconds
                )
            THEN v_now

            ELSE limits.window_started_at

        END

    RETURNING request_count INTO v_count;


    RETURN v_count <= p_max_requests;

END;

$$;


-- Only trusted server-side code can consume limits

REVOKE ALL ON FUNCTION public.consume_api_rate_limit(
    text,
    integer,
    integer
)
FROM PUBLIC, anon, authenticated;


GRANT EXECUTE ON FUNCTION public.consume_api_rate_limit(
    text,
    integer,
    integer
)
TO service_role;


COMMIT;