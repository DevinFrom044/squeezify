import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders, errorResponse, jsonResponse } from "../_shared/cors.ts";
import { toStatsPayload, type StatsRow } from "../_shared/stats.ts";

type EventBody =
  | { event: "install_registered" }
  | { event: "batch_processed"; imageCount: number };

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (request.method !== "POST") {
    return errorResponse("Method not allowed.", 405);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!supabaseUrl || !serviceRoleKey) {
    return errorResponse("Supabase environment is not configured.", 500);
  }

  const body = await readEventBody(request);
  if (!body.ok) {
    return errorResponse(body.error, 400);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey);
  const result =
    body.event.event === "install_registered"
      ? await supabase.rpc("squeezify_register_install").single<StatsRow>()
      : await supabase
          .rpc("squeezify_record_batch", { image_count: body.event.imageCount })
          .single<StatsRow>();

  if (result.error || !result.data) {
    return errorResponse(result.error?.message ?? "Could not record event.", 500);
  }

  return jsonResponse(toStatsPayload(result.data));
});

async function readEventBody(
  request: Request,
): Promise<{ ok: true; event: EventBody } | { ok: false; error: string }> {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return { ok: false, error: "Expected a JSON body." };
  }

  if (!isRecord(body) || typeof body.event !== "string") {
    return { ok: false, error: "Missing event." };
  }

  if (body.event === "install_registered") {
    return { ok: true, event: { event: "install_registered" } };
  }

  if (body.event === "batch_processed") {
    if (typeof body.imageCount !== "number" || !Number.isInteger(body.imageCount)) {
      return { ok: false, error: "imageCount must be an integer." };
    }

    if (body.imageCount < 1 || body.imageCount > 50) {
      return { ok: false, error: "imageCount must be between 1 and 50." };
    }

    return {
      ok: true,
      event: { event: "batch_processed", imageCount: body.imageCount },
    };
  }

  return { ok: false, error: "Unsupported event." };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
