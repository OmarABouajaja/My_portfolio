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

const isValidProjectRef = (ref: unknown): ref is string =>
  typeof ref === "string" && /^[a-z0-9]{15,30}$/i.test(ref);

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

    const { action, ref } = await req.json();

    const { data: secretData } = await supabase
      .from("system_secrets")
      .select("value")
      .eq("key", "SUPABASE_PAT")
      .single();

    const SUPABASE_PAT = secretData?.value || Deno.env.get("SUPABASE_PAT");

    if (!SUPABASE_PAT) {
      return json({
        mock: true,
        projects: [
          { id: "mock_proj_1", name: "abouajaja-portfolio", status: "ACTIVE_HEALTHY", region: "eu-west-1", created_at: new Date().toISOString() },
          { id: "mock_proj_2", name: "nexus-engine", status: "ACTIVE_HEALTHY", region: "us-east-1", created_at: new Date().toISOString() },
        ],
        metrics: [
          { cpu_usage: 12.5, memory_usage: 45.2, active_connections: 12 },
        ],
      });
    }

    const headers = {
      Authorization: `Bearer ${SUPABASE_PAT}`,
      "Content-Type": "application/json",
    };

    if (action === "list_projects") {
      const res = await fetch("https://api.supabase.com/v1/projects", { headers });
      const data = await res.json();
      return json({ projects: data });
    }

    if (action === "get_metrics") {
      if (!isValidProjectRef(ref)) return json({ error: "Invalid project ref" }, 400);
      const res = await fetch(`https://api.supabase.com/v1/projects/${ref}/network-restrictions`, { headers });
      const data = await res.json();
      return json({ metrics: { network_restrictions: data } });
    }

    return json({ error: "Unknown action" }, 400);
  } catch (error) {
    console.error("admin-supabase:", error);
    return json({ error: "Internal server error" }, 500);
  }
});
