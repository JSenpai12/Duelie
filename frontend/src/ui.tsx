import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Inbox } from 'lucide-react'
import { initials, type Client } from './duelie'

export type Format = { money: (n: number, compact?: boolean) => string; date: (s: string, long?: boolean) => string; client: (id: string) => Client }
export const field = 'min-h-11 w-full rounded-lg border border-line bg-white px-3 py-2 text-ink placeholder:text-muted focus:border-accent'
export function Action({ primary, className = '', children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { primary?: boolean }) {
  return <button type="button" {...props} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-[9px] border px-3.5 py-2 text-sm font-semibold whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-60 ${primary ? 'border-[#6044cd] bg-[#6044cd] text-white shadow-[0_2px_4px_#3a248530] hover:bg-[#5136b8]' : 'border-line bg-white text-ink hover:bg-canvas'} ${className}`}>{children}</button>
}
export function Panel({ children }: { children: ReactNode }) {
  return <section className="min-w-0 rounded-[15px] border border-line bg-white shadow-[0_2px_4px_#27213d04]">{children}</section>
}
export function Empty({ text }: { text: string }) {
  return <div className="grid justify-items-center gap-2 border-t border-line px-4 py-8 text-center text-muted"><Inbox size={24}/><p>{text}</p></div>
}
export function Avatar({ name, color, small }: { name: string; color: string; small?: boolean }) {
  return <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-[9px] font-bold ${small ? 'size-8 text-xs' : 'size-9 text-xs'} ${color}`}>{initials(name)}</span>
}
export function Badge({ value }: { value: string }) {
  const styles: Record<string, string> = { Overdue: 'bg-[#fbe9ed] text-[#a12b48]', 'Due today': 'bg-[#fff0d9] text-[#875009]', Paid: 'bg-[#e2f5ec] text-[#146348]', Pending: 'bg-[#fff2dc] text-[#875009]', Partial: 'bg-[#eee8ff] text-[#5437ab]', Draft: 'bg-[#eeedf2] text-[#534e63]' }
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs leading-none font-bold whitespace-nowrap ${styles[value] || styles.Draft}`}><span aria-hidden="true" className="size-1.5 rounded-full bg-current"/>{value}</span>
}
export function HeroArt() {
  return <svg aria-hidden="true" viewBox="0 0 510 190" className="pointer-events-none absolute right-0 bottom-0 hidden h-full w-[48%] lg:block" preserveAspectRatio="xMaxYMid slice">
    <defs>
      <pattern id="hero-dots" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#a992d9" opacity=".5"/></pattern>
      <filter id="hero-shadow" x="-40%" y="-40%" width="180%" height="200%"><feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#7357a6" floodOpacity=".22"/></filter>
      <clipPath id="orb-cut"><circle cx="363" cy="102" r="105"/></clipPath>
    </defs>
    <circle cx="363" cy="102" r="105" fill="#e5d8fb"/>
    <g clipPath="url(#orb-cut)" fill="none" stroke="#d3c1f1"><circle cx="363" cy="102" r="81"/><circle cx="363" cy="102" r="57"/><path d="M250 102h226M363-10v224"/></g>
    <ellipse cx="345" cy="105" rx="156" ry="50" transform="rotate(-22 345 105)" fill="none" stroke="#c7b3ee" strokeDasharray="4 5"/>
    <path d="M420 10h90v177h-90z" fill="url(#hero-dots)"/>
    <g transform="translate(325 29) rotate(15 61 65)" filter="url(#hero-shadow)">
      <rect width="118" height="126" rx="13" fill="#c7aff3" stroke="#b99fe9"/>
      <path d="M18 28h42m-42 12h58m-58 13h45m-45 28h78m-78 12h66" stroke="#a884e0" strokeWidth="4" strokeLinecap="round"/>
    </g>
    <g transform="translate(261 23) rotate(-12 62 67)" filter="url(#hero-shadow)">
      <rect width="122" height="143" rx="12" fill="#fdfbff" stroke="#d9c9f5"/>
      <rect x="14" y="14" width="29" height="29" rx="7" fill="#e9dfff"/>
      <path d="M23 21h8l4 4v11H23zm8 0v5h4m-9 4h6m-6 3h6" fill="none" stroke="#7253bd" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M52 23h43m-43 9h29" stroke="#b59bdd" strokeWidth="4" strokeLinecap="round"/>
      <path d="M15 58h91m-91 20h91m-91 20h91" stroke="#e7ddf5"/>
      <path d="M16 68h43m-43 20h32m29-20h28m-23 20h23" stroke="#c9b9e1" strokeWidth="3" strokeLinecap="round"/>
      <rect x="15" y="111" width="92" height="17" rx="4" fill="#eee5ff"/>
      <path d="M22 119.5h21m31 0h25" stroke="#a78acb" strokeWidth="3" strokeLinecap="round"/>
    </g>
    <g transform="translate(391 112)" filter="url(#hero-shadow)"><circle r="22" fill="#6d50d0"/><path d="m-8 0 5 5L8-6" fill="none" stroke="white" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/></g>
    <g stroke="#9574d8" strokeWidth="1.6" strokeLinecap="round"><path d="M230 38v16m-8-8h16M446 49v16m-8-8h16M211 132v10m-5-5h10M436 148v10m-5-5h10"/></g>
    <circle cx="251" cy="145" r="3" fill="#ad91e6"/><circle cx="418" cy="34" r="3" fill="#ad91e6"/><circle cx="470" cy="113" r="3" fill="#ad91e6"/>
  </svg>
}
