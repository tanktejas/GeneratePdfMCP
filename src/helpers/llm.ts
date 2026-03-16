import fetch from "node-fetch";
import { config } from "../config.js";

export async function renderTemplateWithLLM(templateHtml: string, prompt: string): Promise<string> {

  const combinedPrompt = `
You are given an HTML template and a user prompt.
Fill the template properly, returning only final HTML.

Template:
${templateHtml}

User Prompt:
${prompt}
`;

  const url = `${config.LLM_API_URL}${config.LLM_MODEL}:generateContent?key=${config.LLM_API_KEY}`;

  const body = {
    contents: [
      {
        parts: [
          { text: combinedPrompt }
        ]
      }
    ]
  };

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`LLM Error: ${res.status} — ${text}`);
  }

  const json: any = await res.json();

  // for v1
  const html =
    json?.candidates?.[0]?.content?.parts?.[0]?.text ??
    null;

  if (!html) throw new Error("LLM returned no HTML");

  return html;
}
