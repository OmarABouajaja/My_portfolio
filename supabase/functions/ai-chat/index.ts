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

const ALLOWED_ROLES = new Set(["user", "assistant"]);

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  try {
    // Require authenticated admin session to protect GROQ_API_KEY quota
    const authHeader = req.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return json({ error: "Unauthorized" }, 401);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY") || "";
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: { user }, error: userErr } = await supabase.auth.getUser();
    if (userErr || !user) {
      return json({ error: "Unauthorized" }, 401);
    }

    const { data: isAdmin, error: roleErr } = await supabase.rpc("is_admin");
    if (roleErr || !isAdmin) {
      return json({ error: "Forbidden" }, 403);
    }

    const body = await req.json();
    const rawMessages = body?.messages;
    const rawSystemPrompt = typeof body?.systemPrompt === "string" ? body.systemPrompt.slice(0, 4000) : "";

    if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
      return json({ error: "Invalid messages payload" }, 400);
    }

    const messages = rawMessages
      .slice(-20)
      .filter((m: any) => m && ALLOWED_ROLES.has(m.role) && typeof m.content === "string")
      .map((m: any) => ({ role: m.role, content: m.content.slice(0, 4000) }));

    if (messages.length === 0) {
      return json({ error: "No valid messages provided" }, 400);
    }

    const apiKey = Deno.env.get("GROQ_API_KEY");
    if (!apiKey) {
      return json({ error: "AI service not configured" }, 503);
    }

    const groqPayload = {
      model: "llama-3.3-70b-versatile",
      messages: [
        ...(rawSystemPrompt ? [{ role: "system", content: rawSystemPrompt }] : []),
        ...messages,
      ],
      temperature: 0.7,
      max_tokens: 500,
    };

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(groqPayload),
    });

    if (!response.ok) {
      console.error("Groq API Error:", response.status);
      return json({ error: "Upstream AI request failed" }, 502);
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || "";
    return json({ response: text }, 200);
  } catch (error) {
    console.error("AI Chat Error:", error);
    return json({ error: "Internal server error" }, 500);
  }
});
