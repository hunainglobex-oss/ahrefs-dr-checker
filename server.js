const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const PORT = process.env.PORT || 3000;
const INDEX = path.join(__dirname, "index.html");

function send(res, status, body, type = "application/json; charset=utf-8") {
  res.writeHead(status, { "Content-Type": type, "Cache-Control": "no-store" });
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  if (req.method === "GET" && (req.url === "/" || req.url === "/index.html")) {
    try { return send(res, 200, fs.readFileSync(INDEX), "text/html; charset=utf-8"); }
    catch { return send(res, 500, JSON.stringify({ error: "Checker page is missing." })); }
  }

  if (req.method === "POST" && req.url === "/api/dr4") {
    let raw = "";
    req.on("data", chunk => {
      raw += chunk;
      if (raw.length > 12000) req.destroy();
    });
    req.on("end", async () => {
      try {
        const body = JSON.parse(raw || "{}");
        const key = typeof body.api_key === "string" ? body.api_key.trim() : "";
        const domain = typeof body.domain === "string" ? body.domain.trim().toLowerCase() : "";
        if (!key || key.length > 4096) return send(res, 400, JSON.stringify({ error: "A valid API key is required." }));
        if (!/^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(domain))
          return send(res, 400, JSON.stringify({ error: "Enter a valid domain name." }));

        const url = new URL("https://api.ahrefs.com/v3/public/domain-rating-free");
        url.searchParams.set("target", domain);
        url.searchParams.set("version", "dr4");
        url.searchParams.set("output", "json");

        const upstream = await fetch(url, {
          headers: { Authorization: "Bearer " + key, Accept: "application/json" },
          signal: AbortSignal.timeout(25000)
        });
        const text = await upstream.text();
        res.writeHead(upstream.status, {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store"
        });
        return res.end(text);
      } catch (err) {
        return send(res, 502, JSON.stringify({ error: err.name === "TimeoutError" ? "Ahrefs request timed out." : "Could not reach Ahrefs. Please try again." }));
      }
    });
    return;
  }

  send(res, 404, JSON.stringify({ error: "Not found." }));
});

server.listen(PORT, "0.0.0.0", () => console.log("DR4 checker listening on " + PORT));
