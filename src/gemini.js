// Thin client that forwards prompts to the backend API.
// Preserves existing `main(prompt)` interface used by the app.

async function main(prompt) {
  if (prompt === undefined || prompt === null) {
    throw new Error('prompt is required');
  }
  const body = { prompt: String(prompt) };

  const res = await fetch('/api/ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    let errText = `AI request failed: ${res.status} ${res.statusText}`;
    try {
      const json = await res.json();
      if (json && json.error) errText += ` - ${json.error}`;
    } catch (_) {}
    throw new Error(errText);
  }

  const data = await res.json();
  if (!data || typeof data.text !== 'string') {
    throw new Error('Invalid response from AI backend');
  }

  return String(data.text);
}

export default main;
