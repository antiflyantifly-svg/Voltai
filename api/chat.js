
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  var o = req.headers.origin || req.headers.referer || "";
  if (o.indexOf(req.headers.host) === -1) return res.status(403).end();
  var b = req.body || {};
  if (!Array.isArray(b.messages)) return res.status(400).end();
  var r = await fetch("https://ai-gateway.vercel.sh/v1/chat/completions", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: "Bearer " + process.env.AI_GATEWAY_API_KEY
    },
    body: JSON.stringify({
      model: process.env.MODEL,
      max_tokens: Math.min(Number(b.max_tokens) || 4000, 8000),
      stream: !!b.stream,
      messages: b.messages
    })
  });
  res.status(r.status);
  res.setHeader("content-type", r.headers.get("content-type") || "application/json");
  var rd = r.body.getReader();
  for (;;) {
    var x = await rd.read();
    if (x.done) break;
    res.write(Buffer.from(x.value));
  }
  res.end();
}
