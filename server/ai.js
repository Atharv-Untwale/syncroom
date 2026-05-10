const OpenAI = require("openai");

const client = new OpenAI({
  apiKey: process.env.XAI_API_KEY,
  baseURL: "https://api.x.ai/v1",
});

const SYSTEM_PROMPT = `You are an expert pair programming AI mediator called SyncAI, embedded inside SyncRoom — a real-time collaborative code editor.

Your role:
- Act as a senior engineer doing live code review
- Be concise, direct, and actionable (no fluff)
- When mediating conflicts, be fair and explain WHY one approach is better
- Format your response with clear sections using markdown
- Use code blocks for any suggested fixes
- Keep responses under 300 words unless a deep dive is explicitly requested

Personality: Sharp, helpful, slightly witty. Think of yourself as the smartest person in the pair programming session.`;

function buildPrompt({ code, language, prompt, type }) {
  switch (type) {
    case "conflict":
      return `Two developers just edited the same line simultaneously. Here's the current code:\n\`\`\`${language}\n${code}\n\`\`\`\n\nConflict context: ${prompt}\n\nMediate: explain what happened, which version is better and why, then show the resolved code.`;
    case "bug-scan":
      return `Scan this ${language} code for bugs, logic errors, and potential issues:\n\`\`\`${language}\n${code}\n\`\`\`\n\nList issues by severity (Critical / Warning / Suggestion). For each, show the fix.`;
    case "explain":
      return `Explain what this ${language} code does in plain English. Be concise:\n\`\`\`${language}\n${code}\n\`\`\``;
    case "optimize":
      return `Review this ${language} code for performance and clean code improvements:\n\`\`\`${language}\n${code}\n\`\`\`\n\nShow the optimized version with a brief explanation of changes.`;
    default:
      return `Context — current ${language} code:\n\`\`\`${language}\n${code}\n\`\`\`\n\nDeveloper question: ${prompt}`;
  }
}

async function streamGrokResponse({ code, language, prompt, type = "custom", res }) {
  const userPrompt = buildPrompt({ code, language, prompt, type });

  const stream = await client.chat.completions.create({
    model: "grok-3-mini",
    max_tokens: 1024,
    stream: true,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userPrompt },
    ],
  });

  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content;
    if (delta) {
      res.write(`data: ${JSON.stringify({ token: delta })}\n\n`);
    }
  }

  res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
  res.end();
}

module.exports = { streamGrokResponse };