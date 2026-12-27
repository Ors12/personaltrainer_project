// Vercel szerveroldali függvény: a kapcsolati űrlap üzenetét a Resend
// szolgáltatással küldi el e-mailben.
//
// Szükséges környezeti változók (Vercel → Project → Settings → Environment Variables):
//   RESEND_API_KEY      – a Resend API-kulcs (titkos, soha ne kerüljön a kódba)
//   CONTACT_TO_EMAIL    – ide érkeznek az üzenetek (pl. az edző Gmail-címe)
//   CONTACT_FROM_EMAIL  – feladó, a Resendben ellenőrzött domainről
//                         pl. "Szilasi Boldizsár weboldal <urlap@orsdigital.hu>"

const MAX = { name: 100, email: 200, goal: 100, message: 3000 };

const escapeHtml = s =>
  String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const isEmail = s => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "method_not_allowed" });
  }

  const { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL || !CONTACT_FROM_EMAIL) {
    return res.status(503).json({ ok: false, error: "not_configured" });
  }

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  body = body || {};

  // Robotcsapda: a látogató nem látja ezt a mezőt, csak a spamrobotok töltik ki.
  if (body.website) return res.status(200).json({ ok: true });

  const name = String(body.name || "").trim().slice(0, MAX.name);
  const email = String(body.email || "").trim().slice(0, MAX.email);
  const goal = String(body.goal || "").trim().slice(0, MAX.goal);
  const message = String(body.message || "").trim().slice(0, MAX.message);

  if (!name || !isEmail(email) || !goal) {
    return res.status(400).json({ ok: false, error: "invalid_input" });
  }

  const text =
    `Új érdeklődés a weboldalról\n\n` +
    `Név: ${name}\nEmail: ${email}\nCél: ${goal}\n\nÜzenet:\n${message || "Nincs megadva."}\n\n` +
    `Válaszhoz egyszerűen nyomj a Válasz gombra – a levél az érdeklődőnek megy.`;

  const html = `
    <div style="font-family:Arial,sans-serif;font-size:15px;color:#222;line-height:1.6">
      <h2 style="margin:0 0 12px">Új érdeklődés a weboldalról</h2>
      <p><strong>Név:</strong> ${escapeHtml(name)}<br>
         <strong>Email:</strong> <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a><br>
         <strong>Cél:</strong> ${escapeHtml(goal)}</p>
      <p><strong>Üzenet:</strong><br>${escapeHtml(message || "Nincs megadva.").replace(/\n/g, "<br>")}</p>
      <p style="color:#777;font-size:13px">Válaszhoz egyszerűen nyomj a Válasz gombra – a levél az érdeklődőnek megy.</p>
    </div>`;

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: CONTACT_FROM_EMAIL,
        to: CONTACT_TO_EMAIL.split(",").map(s => s.trim()).filter(Boolean),
        reply_to: email,
        subject: `Személyi edzés érdeklődés – ${name}`,
        text,
        html
      })
    });
    if (!r.ok) {
      console.error("Resend hiba:", r.status, await r.text());
      return res.status(502).json({ ok: false, error: "send_failed" });
    }
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Küldési hiba:", err);
    return res.status(502).json({ ok: false, error: "send_failed" });
  }
};
