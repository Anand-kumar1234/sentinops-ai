const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export async function triggerIncident(payload) {
  const res = await fetch(`${BASE_URL}/api/incident`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const detail = await res.text();
    throw new Error(detail || `Request failed with status ${res.status}`);
  }

  return res.json();
}
