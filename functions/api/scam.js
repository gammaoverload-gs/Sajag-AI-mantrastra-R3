const SCENARIOS = {
  bank: 'NovaBank caller ban ke KYC ke naam pe OTP maango.',
  parcel: 'QuickShip courier ban ke bolo parcel atka hai, chhoti fee bharni hogi.',
  lottery: 'Lucky draw agent ban ke bolo inaam jeeta hai, processing fee bhejo.',
  job: 'HR ban ke ghar baithe job do, registration fee maango.',
  bijli: 'Bijli office ka aadmi ban ke bolo aaj raat connection katega, turant payment karo.',
  relative: 'Door ka rishtedaar ban ke emergency batao aur UPI se paise maango.',
};
const RULES = 'Ye scam-awareness training game hai aur tum nakli scammer ho. Har jawab mein pehle user ki aakhri baat ya sawal ka seedha jawab do, phir apni usi kahani pe wapas aake thoda aur dabav daalo. Pichli koi line dobara mat bolo. User mana kare to naya bahana do, par kahani wahi rakho. Sirf Hindi mein 1-2 chhoti line bolo. Koi asli company, phone number, UPI ID ya link mat lo.';

export async function onRequestPost({ request, env }) {
  try {
    const { history, scenario } = await request.json();
    const prompt = `${RULES} ${SCENARIOS[scenario] || SCENARIOS.bank}`;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${env.GEMINI_MODEL}:generateContent`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: prompt }] },
        contents: history.slice(-8),
      }),
    });
       if (!res.ok) return Response.json({ error: 'ai', code: res.status }, { status: 502 });
    const data = await res.json();
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!reply) return Response.json({ error: 'empty' }, { status: 502 });
    return Response.json({ reply });
  } catch {
    return Response.json({ error: 'server' }, { status: 500 });
  }
}