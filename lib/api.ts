// lib/api.ts

const API_URL = process.env.NEXT_PUBLIC_WP_API_URL;
const USER = process.env.WP_USER;
const PASS = process.env.WP_APP_PASSWORD;

if (!API_URL || !USER || !PASS) {
  throw new Error("Missing WordPress credentials in .env.local");
}

const token = Buffer.from(`${USER}:${PASS}`).toString('base64');

export async function fetchWP<T>(endpoint: string): Promise<T> {
  const res = await fetch(`${API_URL}/${endpoint}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Basic ${token}`,
    },
    cache: 'no-store',
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Failed to fetch data (${res.status}): ${errorText}`);
  }

  return res.json();
}