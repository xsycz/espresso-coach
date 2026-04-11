export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { image, mediaType, barcode } = req.body;

  let beanName = null;

  // --- BARCODE PATH ---
  if (barcode) {
    const lookup = await fetch(
      `https://world.openfoodfacts.org/api/v0/product/${barcode}.json`
    );
    const data = await lookup.json();
    if (data.status === 1) {
      beanName = data.product?.product_name || null;
    }
  }

  // --- BUILD MESSAGES ---
  // If we have an image, ask Claude to read the label first
  const messages = [];

  if (image) {
    messages.push({
      role: 'user',
      content: [
        {
          type: 'image',
          source: {
            type: 'base64',
            media_type: mediaType || 'image/jpeg',
            data: image,
          },
        },
        {
          type: 'text',
          text: beanName
            ? `This is a coffee bag. The barcode identified it as "${beanName}". Confirm or correct the name from the label, then provide detailed coffee information.`
            : `This is a coffee bag. Extract the roaster name and coffee name from the label. Then provide detailed coffee information.`,
        },
      ],
    });
  } else if (beanName) {
    messages.push({
      role: 'user',
      content: `The coffee is: "${beanName}". Provide detailed coffee information.`,
    });
  } else {
    return res.status(400).json({ error: 'No image or barcode provided' });
  }

  // Add the structured output instruction
  const systemPrompt = `You are a specialty coffee expert. When given a coffee product, 
respond ONLY with a JSON object (no markdown, no preamble) in this exact format:
{
  "roaster": "string",
  "name": "string", 
  "origin": "string",
  "process": "string (e.g. Washed, Natural, Honey)",
  "roastLevel": "string (Light, Medium-Light, Medium, Medium-Dark, Dark)",
  "tastingNotes": ["string", "string", "string"],
  "grindRecommendation": {
    "brevilebaristaexpress": "number (1-16 scale)",
    "notes": "string"
  },
  "confidence": "high | medium | low"
}
If you cannot identify the coffee, return { "error": "Could not identify coffee" }`;

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      system: systemPrompt,
      messages,
    }),
  });

  const result = await response.json();
  const text = result.content?.[0]?.text || '';

  try {
    const parsed = JSON.parse(text);
    res.status(200).json(parsed);
  } catch {
    res.status(200).json({ error: 'Could not parse response', raw: text });
  }
}