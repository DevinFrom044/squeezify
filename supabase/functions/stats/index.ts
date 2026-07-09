import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders, errorResponse, jsonResponse } from "../_shared/cors.ts";
import { toStatsPayload, type StatsRow } from "../_shared/stats.ts";

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (request.method !== "GET") {
    return errorResponse("Method not allowed.", 405);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!supabaseUrl || !serviceRoleKey) {
    return errorResponse("Supabase environment is not configured.", 500);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey);
  const { data, error } = await supabase
    .from("squeezify_global_stats")
    .select("total_users,total_images_processed,total_batches_processed")
    .eq("id", true)
    .single<StatsRow>();

  if (error || !data) {
    return errorResponse(error?.message ?? "Could not load stats.", 500);
  }

  return jsonResponse(toStatsPayload(data));
});
