// @ts-nocheck
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const SITE_URL = Deno.env.get("SITE_URL") || "https://omarabouajaja.site";
const corsHeaders = {
  "Access-Control-Allow-Origin": SITE_URL,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const isValidZoneId = (id: unknown): id is string =>
  typeof id === "string" && /^[a-f0-9]{32}$/i.test(id);

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return json({ error: "Unauthorized" }, 401);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY") || "";

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    // Explicitly verify authenticated user AND admin role before accessing ANY secret
    const { data: { user }, error: userErr } = await supabase.auth.getUser();
    if (userErr || !user) {
      return json({ error: "Unauthorized" }, 401);
    }

    const { data: isAdmin, error: roleErr } = await supabase.rpc("is_admin");
    if (roleErr || !isAdmin) {
      return json({ error: "Forbidden" }, 403);
    }

    const { action, zoneId, payload } = await req.json();

    // Fetch token from secure system_secrets table (verified admin identity)
    const { data: secretData } = await supabase
      .from("system_secrets")
      .select("value")
      .eq("key", "CLOUDFLARE_API_TOKEN")
      .single();

    const CLOUDFLARE_API_TOKEN = secretData?.value || Deno.env.get("CLOUDFLARE_API_TOKEN");

    if (!CLOUDFLARE_API_TOKEN) {
      return json({
        mock: true,
        zones: [
          { id: "mock_zone_1", name: "omarabouajaja.site", status: "active", development_mode: 0 },
          { id: "mock_zone_2", name: "api.nexusengine.dev", status: "active", development_mode: 3600 },
        ],
        dns: [
          { id: "dns_1", type: "A", name: "omarabouajaja.site", content: "192.0.2.1", proxied: true },
        ],
      });
    }

    const headers = {
      Authorization: `Bearer ${CLOUDFLARE_API_TOKEN}`,
      "Content-Type": "application/json",
    };

    if (action === "list_zones") {
      const res = await fetch("https://api.cloudflare.com/client/v4/zones", { headers });
      const data = await res.json();
      return json({ zones: data.result });
    }

    if (action === "purge_cache") {
      if (!isValidZoneId(zoneId)) return json({ error: "Invalid zoneId" }, 400);
      const res = await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/purge_cache`, {
        method: "POST",
        headers,
        body: JSON.stringify({ purge_everything: true }),
      });
      const data = await res.json();
      return json({ success: Boolean(data.success) });
    }

    if (action === "toggle_dev_mode") {
      if (!isValidZoneId(zoneId)) return json({ error: "Invalid zoneId" }, 400);
      const value = payload === "on" ? "on" : "off";
      const res = await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/settings/development_mode`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ value }),
      });
      const data = await res.json();
      return json({ success: Boolean(data.success) });
    }

    if (action === "list_dns") {
      if (!isValidZoneId(zoneId)) return json({ error: "Invalid zoneId" }, 400);
      const res = await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/dns_records`, { headers });
      const data = await res.json();
      return json({ dns: data.result });
    }

    if (action === "get_waf_events") {
      if (!isValidZoneId(zoneId)) return json({ error: "Invalid zoneId" }, 400);
      const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      // Parameterized GraphQL query (prevents GraphQL injection)
      const query = `
        query($zoneTag: String!, $since: DateTime!) {
          viewer {
            zones(filter: { zoneTag: $zoneTag }) {
              firewallEventsAdaptiveGroups(
                limit: 15,
                filter: { datetime_gt: $since },
                orderBy: [datetime_DESC]
              ) {
                dimensions {
                  action
                  clientIP
                  clientCountryName
                  userAgent
                  datetime
                }
              }
            }
          }
        }
      `;

      const res = await fetch("https://api.cloudflare.com/client/v4/graphql", {
        method: "POST",
        headers,
        body: JSON.stringify({ query, variables: { zoneTag: zoneId, since } }),
      });
      const data = await res.json();
      const events = data?.data?.viewer?.zones?.[0]?.firewallEventsAdaptiveGroups || [];
      return json({ events: events.map((e: any) => e.dimensions) });
    }

    return json({ error: "Unknown action" }, 400);
  } catch (error) {
    console.error("admin-cloudflare:", error);
    return json({ error: "Internal server error" }, 500);
  }
});
