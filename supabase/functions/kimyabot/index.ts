import { createClient } from "npm:@supabase/supabase-js@2.108.1";

const site = "https://black0knight0.github.io";
const cors = {
  "Access-Control-Allow-Origin": site,
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};
type Turn = { role: "user" | "assistant"; content: string };

function reply(data: { answer: string } | { error: string }, status = 200) {
  return Response.json(data, { status, headers: { ...cors, "Cache-Control": "no-store" } });
}

function readTurns(value: unknown): Turn[] {
  if (!Array.isArray(value)) return [];
  return value.slice(-8).flatMap((turn) => {
    if (turn?.role !== "user" && turn?.role !== "assistant") return [];
    if (typeof turn.content !== "string" || !turn.content.trim()) return [];
    return [{ role: turn.role, content: turn.content.trim().slice(0, 1000) }];
  });
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (request.method !== "POST") return reply({ error: "POST gerekli." }, 405);
  const origin = request.headers.get("Origin");
  if (origin && origin !== site) return reply({ error: "Kaynak izni yok." }, 403);

  const token = request.headers.get("Authorization")?.match(/^Bearer\s+(\S+)$/i)?.[1];
  if (!token) return reply({ error: "Giriş gerekli." }, 401);
  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const openaiKey = Deno.env.get("OPENAI_API_KEY");
  if (!url || !anonKey || !openaiKey) return reply({ error: "KimyaBot şu anda kullanılamıyor." }, 503);

  try {
    const supabase = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user) return reply({ error: "Oturum doğrulanamadı." }, 401);

    const body = await request.text();
    if (body.length > 12_000) return reply({ error: "Mesaj çok uzun." }, 413);
    let payload;
    try {
      payload = JSON.parse(body);
    } catch {
      return reply({ error: "Geçersiz mesaj." }, 400);
    }
    const message = typeof payload?.message === "string" ? payload.message.trim().slice(0, 1000) : "";
    if (!message) return reply({ error: "Bir soru yazmalısın." }, 400);
    const requestedGrade = Number(payload.grade);
    const grade = [9, 10, 11, 12].includes(requestedGrade) ? requestedGrade : 9;
    const input: Turn[] = [...readTurns(payload.history), { role: "user", content: message }];

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${openaiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        max_output_tokens: 1000,
        store: false,
        instructions: `KimyaVerse'te ${grade}. sınıf düzeyine uygun, Türkçe anlatan bir kimya öğretmenisin. Konuyu anlaşılır ve doğru örneklerle açıkla. Öğrenciden kişisel bilgi isteme. Tehlikeli kimyasal işlemler için uygulama talimatı verme. Emin olmadığın bilgileri açıkça belirt.`,
        input,
      }),
      signal: AbortSignal.timeout(22_000),
    });
    if (!response.ok) {
      console.error("kimyabot: model request failed", response.status);
      return reply({ error: "KimyaBot şu anda yanıt veremedi." }, 502);
    }
    const result = await response.json();
    const answer = result.output?.flatMap((item) => item.content ?? [])
      .filter((part) => part.type === "output_text" && typeof part.text === "string")
      .map((part) => part.text).join("\n").trim();
    if (!answer) return reply({ error: "Yanıt oluşturulamadı." }, 502);
    return reply({ answer });
  } catch {
    console.error("kimyabot: request could not be completed");
    return reply({ error: "KimyaBot'a şu anda ulaşılamıyor." }, 503);
  }
});
