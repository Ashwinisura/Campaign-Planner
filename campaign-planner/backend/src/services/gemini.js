import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

/**
 * Builds the system + user prompt that instructs Gemini to return
 * ONLY a JSON object matching the campaign response contract.
 */
function buildPrompt(input) {
  const {
    product_name,
    product_description,
    objective,
    target_region,
    target_language,
    enable_meme_mode,
    competitor_claim,
  } = input;

  return `You are a senior marketing strategist and copywriter. Generate a complete
multi-channel marketing campaign as a SINGLE JSON object and NOTHING ELSE —
no markdown fences, no preamble, no commentary.

Product name: ${product_name}
Product description: ${product_description}
Objective: ${objective}
Target region: ${target_region || 'Not specified'}
Target language / dialect: ${target_language || 'English'}
Meme / viral mode enabled: ${enable_meme_mode ? 'yes' : 'no'}
Competitor claim to counter (optional): ${competitor_claim || 'none'}

Rules:
- If a target language/dialect other than English is given (e.g. Hinglish, Tanglish),
  write the ad copy and scripts using authentic conversational slang and code-mixing
  for that dialect — not a literal/robotic translation.
- If meme mode is enabled, viral_scripts must reference current short-form video
  formats (POV, transitions, trending-audio style hooks) — describe the audio
  style/mood rather than naming real copyrighted songs.
- If a competitor claim is given, counter_hooks must directly rebut it without
  naming the competitor by name.
- Keep the rollout_calendar to 7 entries (day 1–7).

Return JSON matching exactly this shape:
{
  "title": string,
  "personas": [ { "name": string, "pain_point": string } ],
  "viral_scripts": [
    { "format": string, "hook": string, "audio_suggestion": string, "script_body": string }
  ],
  "localized_ad_copy": [
    { "platform": string, "headline": string, "body": string }
  ],
  "email_sequence": [
    { "step": number, "subject": string, "body": string }
  ],
  "counter_hooks": [ string ],
  "budget_allocation": { "<channel>": "<percentage>" },
  "rollout_calendar": [ { "day": number, "channel": string, "action": string } ]
}`;
}

/**
 * Calls Gemini and returns the parsed campaign JSON.
 * Throws if the model output can't be parsed as JSON.
 */
export async function generateCampaign(input) {
  const prompt = buildPrompt(input);

  const result = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
  });
  const rawText = result.text;

  const cleaned = rawText.replace(/```json/g, '').replace(/```/g, '').trim();

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    throw new Error(`Failed to parse Gemini response as JSON: ${err.message}`);
  }
}