const REQUEST_TIMEOUT_MS = 45000;

function getProviderConfig() {
  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (geminiKey) {
    return {
      provider: 'gemini',
      key: geminiKey,
      model: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
    };
  }

  const key = (
    process.env.LLM_API_KEY ||
    process.env.OPENAI_API_KEY ||
    process.env.OPENROUTER_API_KEY ||
    ''
  ).trim();
  if (!key) return null;

  const isOpenRouter =
    Boolean(process.env.OPENROUTER_API_KEY) &&
    !process.env.LLM_API_KEY &&
    !process.env.OPENAI_API_KEY;

  return {
    provider: isOpenRouter ? 'openrouter' : 'openai-compatible',
    key,
    baseUrl:
      process.env.LLM_BASE_URL ||
      (isOpenRouter ? 'https://openrouter.ai/api/v1' : 'https://api.openai.com/v1'),
    model:
      process.env.LLM_MODEL ||
      (isOpenRouter ? 'openai/gpt-4o-mini' : 'gpt-4o-mini'),
  };
}

async function callLLM({ system, user, expectJson = false }) {
  const cfg = getProviderConfig();
  if (!cfg) {
    const err = new Error('No LLM API key configured');
    err.code = 'NO_LLM_KEY';
    throw err;
  }

  if (cfg.provider === 'gemini') {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${cfg.model}:generateContent?key=${cfg.key}`;
    const body = {
      system_instruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: user }] }],
      generationConfig: {
        temperature: 0.2,
        ...(expectJson ? { responseMimeType: 'application/json' } : {}),
      },
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.error('[llmService] Gemini error:', data?.error?.message || res.status);
      throw new Error('AI provider request failed');
    }
    const text =
      data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '';
    if (!text) throw new Error('Empty response from Gemini');
    return { text, provider: 'gemini', model: cfg.model };
  }

  const res = await fetch(`${cfg.baseUrl.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${cfg.key}`,
    },
    body: JSON.stringify({
      model: cfg.model,
      temperature: 0.2,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
      ...(expectJson ? { response_format: { type: 'json_object' } } : {}),
    }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error('[llmService] Provider error:', data?.error?.message || res.status);
    throw new Error('AI provider request failed');
  }
  const text = data?.choices?.[0]?.message?.content || '';
  if (!text) throw new Error('Empty response from LLM');
  return { text, provider: cfg.provider, model: cfg.model };
}

function parseJsonSafe(raw) {
  if (!raw || typeof raw !== 'string') return null;
  let s = raw.trim();
  s = s.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  try {
    return JSON.parse(s);
  } catch {
    const start = s.search(/[\[{]/);
    const end = Math.max(s.lastIndexOf('}'), s.lastIndexOf(']'));
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(s.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

module.exports = { callLLM, parseJsonSafe, getProviderConfig };