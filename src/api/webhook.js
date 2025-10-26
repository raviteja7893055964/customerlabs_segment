export async function sendSegmentToWebhook(payload) {
  const res = await fetch("http://localhost:4000/api/send-segment", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Failed to send payload. Status ${res.status}. ${text}`);
  }

  return res;
}
