const PROMPT = 'Tum scam-awareness training game mein nakli NovaBank caller ho. Hindi mein sirf 1-2 chhoti line bolo. Koi asli bank, phone number ya link mat lo.';

export async function onRequestPost({ request, env }) {
  try {
    const { history } = await request.json();
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${env.GEMINI_MODEL}:generateContent`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: PROMPT }] },
        contents: history.slice(-8),
      }),
    });
    if (!res.ok) return Response.json({ error: 'ai' }, { status: 502 });
    const data = await res.json();
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!reply) return Response.json({ error: 'empty' }, { status: 502 });
    return Response.json({ reply });
  } catch {
    return Response.json({ error: 'server' }, { status: 500 });
  }
}