import type { Client, Invoice } from "./duelie";

const API = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export async function getClients(): Promise<Client[]> {
  const res = await fetch(`${API}/clients`);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}

export async function getInvoices(): Promise<Invoice[]> {
  const res = await fetch(`${API}/invoices`);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}

export async function createClient(client: Client): Promise<void> {
  const res = await fetch(`${API}/clients`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(client),
  });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
}

export async function postInvoice(invoice: Invoice): Promise<void> {
  const res = await fetch(`${API}/invoices`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(invoice),
  });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
}
