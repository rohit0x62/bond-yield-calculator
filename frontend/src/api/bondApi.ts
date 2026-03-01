import type { BondInput, BondResult } from '../types/bond';

const API_URL = 'http://localhost:3000';

export async function calculateBond(input: BondInput): Promise<BondResult> {
  let response: Response;

  try {
    response = await fetch(`${API_URL}/bond/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
  } catch {
    throw new Error('Network error — is the backend running on port 3000?');
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const message =
      body?.message instanceof Array ? body.message.join(', ') : body?.message;
    throw new Error(message || `Request failed (${response.status})`);
  }

  return response.json() as Promise<BondResult>;
}
