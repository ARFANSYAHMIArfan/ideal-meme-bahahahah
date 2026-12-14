// worker.js (Deploy di Cloudflare Workers dengan R2 Binding bernama: BUCKET)
const ALLOWED_ORIGINS = [
  "http://localhost:5500",
  "http://127.0.0.1:5500",
  "lockedinspm.dpdns.org" // cth: "https://lockedinspm27.pages.dev"
];

function corsHeaders(origin) {
  const allowOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization"
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const headers = corsHeaders(origin);

    if (request.method === "OPTIONS") {
      return new Response(null, { headers });
    }

    // Semak token Firebase ID dihantar dalam header Authorization
    const authHeader = request.headers.get("Authorization") || "";
    if (!authHeader.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Akses tidak dibenarkan (Tiada token)." }), {
        status: 401,
        headers: { ...headers, "Content-Type": "application/json" }
      });
    }

    const url = new URL(request.url);

    // 1. MUAT NAIK FAIL PDF (POST /upload)
    if (request.method === "POST" && url.pathname === "/upload") {
      try {
        const formData = await request.formData();
        const file = formData.get("file");
        const path = formData.get("path");

        if (!file || !path) {
          return new Response(JSON.stringify({ error: "Fail atau laluan tidak lengkap." }), {
            status: 400,
            headers: { ...headers, "Content-Type": "application/json" }
          });
        }

        await env.BUCKET.put(path, file.stream(), {
          httpMetadata: { contentType: "application/pdf" }
        });

        return new Response(JSON.stringify({ ok: true, path }), {
          headers: { ...headers, "Content-Type": "application/json" }
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { ...headers, "Content-Type": "application/json" }
        });
      }
    }

    // 2. PADAM FAIL PDF (DELETE /delete)
    if (request.method === "DELETE" && url.pathname === "/delete") {
      try {
        const { path } = await request.json();
        if (!path) {
          return new Response(JSON.stringify({ error: "Laluan fail tiada." }), {
            status: 400,
            headers: { ...headers, "Content-Type": "application/json" }
          });
        }

        await env.BUCKET.delete(path);
        return new Response(JSON.stringify({ ok: true }), {
          headers: { ...headers, "Content-Type": "application/json" }
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { ...headers, "Content-Type": "application/json" }
        });
      }
    }

    return new Response("Not Found", { status: 404, headers });
  }
};
