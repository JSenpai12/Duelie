import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Inbox } from 'lucide-react'
import { initials, type Client } from './duelie'

export type Format = { money: (n: number, compact?: boolean) => string; date: (s: string, long?: boolean) => string; client: (id: string) => Client }
export const field = 'min-h-11 w-full rounded-lg border border-line bg-surface px-3 py-2 text-ink placeholder:text-muted focus:border-accent'
export function Action({ primary, className = '', children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { primary?: boolean }) {
  return <button type="button" {...props} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-60 ${primary ? 'border-brand bg-brand text-on-brand hover:bg-accent' : 'border-line bg-surface text-ink hover:bg-canvas'} ${className}`}>{children}</button>
}
export function Panel({ children }: { children: ReactNode }) {
  return <section className="min-w-0 rounded-2xl border border-transparent bg-surface shadow-[0_1px_8px_rgb(0_0_0/0.08)]">{children}</section>
}
export function Empty({ text }: { text: string }) {
  return <div className="grid justify-items-center gap-2 border-t border-line px-4 py-8 text-center text-muted"><Inbox size={24}/><p>{text}</p></div>
}
export function Avatar({ name, color, small }: { name: string; color: string; small?: boolean }) {
  return <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-[9px] font-bold ${small ? 'size-8 text-xs' : 'size-9 text-xs'} ${color}`}>{initials(name)}</span>
}
export function Badge({ value }: { value: string }) {
  const styles: Record<string, string> = { Overdue: 'bg-red-50 text-red-700', 'Due today': 'bg-orange-50 text-orange-800', Paid: 'bg-green-50 text-green-800', Pending: 'bg-amber-50 text-amber-800', Partial: 'bg-blue-50 text-blue-800', Draft: 'bg-gray-100 text-gray-700' }
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs leading-none font-bold whitespace-nowrap ${styles[value] || styles.Draft}`}><span aria-hidden="true" className="size-1.5 rounded-full bg-current"/>{value}</span>
}
export function Logo() {
  return (
    <span className='grid size-9 place-items-center rounded-full bg-brand text-on-brand'>
      <svg
        width='22'
        height='22'
        viewBox='0 0 24 24'
        fill='none'
        aria-hidden='true'
      >
        <path
          d='M6 5h6.2a7 7 0 1 1 0 14H6v-4h5.9a3 3 0 1 0 0-6H6z'
          fill='currentColor'
        />
        <path d='M3 11h6v2H3z' fill='#cfe4ff' />
      </svg>
    </span>
  );
}
