export type Item = { description: string; quantity: number; price: number }
export type Payment = { date: string; amount: number }
export type Client = { id: string; name: string; company: string; email: string; color: string }
export type Invoice = { id: string; number: string; client: string; issue: string; due: string; items: Item[]; notes: string; draft: boolean; payments: Payment[]; contact: string; next: string; awaiting: boolean }
export type Preferences = { name: string; email: string; currency: string; region: string; terms: number; interval: number; tone: string }
export const defaults: Preferences = { name: 'Alex Morgan', email: 'alex@example.com', currency: 'PHP', region: 'en-PH', terms: 14, interval: 3, tone: 'Polite' }
export function day(delta = 0, anchor = new Date()) {
  const d = new Date(anchor)
  d.setDate(d.getDate() + delta)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export const today = day()
export const parse = (s: string) => new Date(`${s}T12:00:00`)
export const late = (s: string) => Math.max(0, Math.round((Date.parse(today) - Date.parse(s)) / 86400000))
export const cents = (n: number) => Math.round(n * 100)
export const total = (i: Invoice) => i.items.reduce((sum, x) => sum + cents(x.price * x.quantity), 0) / 100
export const paid = (i: Invoice) => i.payments.reduce((sum, x) => sum + cents(x.amount), 0) / 100
export const balance = (i: Invoice) => Math.max(0, cents(total(i) - paid(i))) / 100
export const status = (i: Invoice) => i.draft ? 'Draft' : !balance(i) ? 'Paid' : i.due < today ? 'Overdue' : i.due === today ? 'Due today' : paid(i) ? 'Partial' : 'Pending'
export const active = (i: Invoice) => !i.draft && balance(i) > 0
export const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map(x => x[0]).join('').toUpperCase()
export const tones = ['Polite', 'Friendly', 'Firm']
export const colors = ['bg-violet-100 text-violet-800', 'bg-blue-100 text-blue-800', 'bg-teal-100 text-teal-800', 'bg-amber-100 text-amber-900', 'bg-rose-100 text-rose-800']
export const sampleClients: Client[] = [
  { id: 'acme', name: 'Acme Creative', company: 'Acme Creative Co.', email: 'billing@acme.example', color: colors[0] },
  { id: 'north', name: 'Northstar Studio', company: 'Northstar Studio', email: 'hello@northstar.example', color: colors[1] },
  { id: 'pixel', name: 'Pixelworks', company: 'Pixelworks', email: 'accounts@pixelworks.example', color: colors[2] },
  { id: 'bright', name: 'Brightline Media', company: 'Brightline Media', email: 'finance@brightline.example', color: colors[3] },
  { id: 'form', name: 'Form & Field', company: 'Form & Field', email: 'hello@formfield.example', color: colors[4] },
]
function sample(n: number, client: string, description: string, price: number, due: number, next: number | null, contact: number | null, payment = 0): Invoice {
  return { id: String(n), number: `INV-00${n}`, client, issue: day(due - 14), due: day(due), items: [{ description, price, quantity: 1 }], notes: '', draft: false, payments: payment ? [{ date: today, amount: payment }] : [], contact: contact === null ? '' : day(contact), next: next === null ? '' : day(next), awaiting: false }
}
export const sampleInvoices = [
  sample(1, 'acme', 'Brand identity design', 15000, -8, 0, -4),
  sample(2, 'north', 'Website design sprint', 8500, 0, 0, null),
  sample(3, 'pixel', 'Product illustration', 12000, -3, null, null, 12000),
  sample(4, 'bright', 'Social campaign design', 6000, 5, 1, -5),
  sample(5, 'form', 'Editorial layout', 4500, 12, 6, null, 1500),
  sample(6, 'pixel', 'Creative consultation', 6500, -1, null, null, 6500),
]
export const reminderMessage = (tone: string, client: string, detail: string, days: number, sender: string) =>
  `Hi ${client} team,\n\n${tone === "Friendly" ? `Hope you're doing well! Just a quick check-in: ${detail} Could you let me know when I can expect payment?` : tone === "Firm" ? `${detail} Please confirm your expected payment date${days ? " as soon as possible" : " so I can update my records"}.` : `I’m following up on your invoice. ${detail} When you have a moment, could you share an update on the payment timeline?`}\n\n${tone === "Firm" ? "Regards," : "Thank you,"}\n${sender}`
