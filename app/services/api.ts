import { MOCK_RESOURCES } from '@/data/mockResources';
import { BookingItem, LabResource } from '@/types/lab';

// Backend teammate: create .env.local with NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? '';

export async function fetchResources(): Promise<LabResource[]> {
  if (!API_BASE) return MOCK_RESOURCES;
  const res = await fetch(`${API_BASE}/api/resources`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to load resources from backend');
  return res.json();
}

export async function submitReservation(payload: {
  resourceId: string;
  date: string;
  timeSlot: string;
  quantity: number;
}): Promise<BookingItem> {
  if (!API_BASE) {
    throw new Error('Backend URL not configured yet; using local state.');
  }
  const res = await fetch(`${API_BASE}/api/reservations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.detail || 'Reservation conflict or policy error');
  }
  return res.json();
}

export async function askLabAssistant(prompt: string): Promise<{ reply: string }> {
  if (!API_BASE) {
    return {
      reply:
        'AI Assistant endpoint is not connected yet. Connect /api/ai/chat to enable RAG + tool calling.',
    };
  }
  const res = await fetch(`${API_BASE}/api/ai/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: prompt }),
  });
  if (!res.ok) throw new Error('AI assistant request failed');
  return res.json();
}