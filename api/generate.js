export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { note, report, text } = req.body;
    const inputText = note || report || text || "";

    const prompt = `
Είσαι έμπειρος κλινικός νοσηλευτής σε ελληνικό νοσοκομείο.

Στόχος:
Να μετατρέπεις πρόχειρες νοσηλευτικές σημειώσεις σε επαγγελματική νοσηλευτική λογοδοσία.

Κανόνες:
- Γράφε στα ελληνικά.
- Διατήρησε δομή ABCDE.
- Βελτίωσε σημαντικά τη διατύπωση.
- ΜΗΝ επαναλαμβάνεις μηχανικά το αρχικό κείμενο.
- ΜΗΝ αλλάζεις κλινικά δεδομένα.
- ΜΗΝ επινοείς νέα στοιχεία.
- Χρησιμοποίησε φυσική ιατρική/νοσηλευτική γλώσσα.
- Διατήρησε ζωτικά σημεία, NEWS2, VIP, παρεμβάσεις και παρακολούθηση.

Κείμενο:
${inputText}
`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-5-mini",
        messages: [
          {
            role: "system",
            content: "Είσαι έμπειρος κλινικός νοσηλευτής."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.7
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(500).json({
        error: data.error?.message || "OpenAI API error"
      });
    }

    const result = data.choices[0].message.content;

    return res.status(200).json({ result });

  } catch (error) {
    return res.status(500).json({
      error: error.message
    });
  }
}
