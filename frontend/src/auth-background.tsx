import { Check, Send } from 'lucide-react'
import { Badge } from './ui'

const card = 'rounded-2xl bg-surface p-4 text-ink shadow-[0_30px_60px_-20px_rgb(0_10_40/0.6)] animate-float'
const rows = [
  ['Acme Creative', '₱15,000.00', 'Overdue'],
  ['Northstar Studio', '₱8,500.00', 'Due today'],
  ['Brightline Media', '₱6,000.00', 'Pending'],
]

// Brand panel beside the login and signup forms (wide screens only).
export default function AuthBackground() {
  return (
    <aside aria-hidden="true" className="relative isolate hidden overflow-hidden bg-[linear-gradient(145deg,#06152e,#0a3f86_50%,#0071e3)] p-12 text-white lg:flex lg:flex-col lg:justify-center xl:p-16">
      <div className="absolute -top-32 -right-24 -z-10 size-[30rem] rounded-full bg-cyan-300/40 blur-3xl" />
      <div className="absolute -bottom-40 -left-24 -z-10 size-[32rem] rounded-full bg-indigo-500/50 blur-3xl" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(rgb(255_255_255/0.09)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.09)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:linear-gradient(160deg,black,transparent_75%)]" />
      <div className="absolute top-1/2 -right-1/4 -z-10 h-40 w-[140%] -rotate-12 bg-[linear-gradient(90deg,transparent,rgb(103_232_249/0.28),transparent)] blur-xl" />

      <div className="mx-auto w-full max-w-lg">
        <p className="text-4xl leading-tight font-bold tracking-tight xl:text-5xl">
          Know who’s paying. <span className="text-cyan-300">Know what needs attention.</span>
        </p>
        <p className="mt-4 text-lg text-white/80">Invoices, payments and follow-ups in one place.</p>

        <div className="mt-10 grid gap-4">
          <div className={card}>
            <p className="text-muted">Total outstanding</p>
            <p className="text-3xl font-bold tracking-tight">₱32,500.00</p>
            <svg viewBox="0 0 300 60" preserveAspectRatio="none" className="mt-2 h-14 w-full text-brand">
              <path d="M0 50 L50 38 L100 44 L150 24 L200 30 L250 12 L300 16 V60 H0 Z" fill="currentColor" opacity="0.12" />
              <path d="M0 50 L50 38 L100 44 L150 24 L200 30 L250 12 L300 16" fill="none" stroke="currentColor" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
            </svg>
          </div>
          <ul className={`${card} mr-10 grid gap-3 [animation-delay:-2s]`}>
            {rows.map(([name, amount, status]) => (
              <li key={name} className="grid grid-cols-[1fr_auto_6rem] items-center gap-3">
                <strong className="truncate">{name}</strong>
                <span className="tabular-nums">{amount}</span>
                <span className="justify-self-end"><Badge value={status} /></span>
              </li>
            ))}
          </ul>
          <div className="ml-10 grid grid-cols-2 gap-4">
            <p className={`${card} flex items-center gap-2 font-semibold [animation-delay:-4s]`}><Send size={16} className="shrink-0 text-brand" /> Reminder draft ready</p>
            <p className={`${card} flex items-center gap-2 font-semibold [animation-delay:-1s]`}><Check size={16} className="shrink-0 text-green-700" /> Payment recorded</p>
          </div>
        </div>
        <p className="mt-6 text-xs text-white/70">Shown with example data</p>
      </div>
    </aside>
  )
}
