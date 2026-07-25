const API_URL = import.meta.env.VITE_API_URL;

export async function generateCampaign(payload) {
  const res = await fetch(`${API_URL}/api/generate-campaign`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const json = await res.json();

  if (!res.ok || !json.success) {
    throw new Error(json.error || 'Failed to generate campaign');
  }

  return json.data;
}
