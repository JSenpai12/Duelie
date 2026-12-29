import type { Client, Invoice } from "./duelie";
import { supabase } from "./auth";

const API = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

async function authFetch(url: string, init: RequestInit = {}) {
  const { data } = await supabase.auth.getSession();
  const headers = new Headers(init.headers);
  if (data.session) headers.set("Authorization", `Bearer ${data.session.access_token}`);
  return fetch(url, { ...init, headers });
}

export async function getClients(): Promise<Client[]> {
  const res = await authFetch(`${API}/clients`);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}

export async function getInvoices(): Promise<Invoice[]> {
  const res = await authFetch(`${API}/invoices`);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}

export async function createClient(client: Client): Promise<void> {
  const res = await authFetch(`${API}/clients`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(client),
  });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
}

export async function postInvoice(invoice: Invoice): Promise<void> {
  const res = await authFetch(`${API}/invoices`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(invoice),
  });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
}
