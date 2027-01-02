import { useState } from 'react'
import { ArrowDownLeft, ArrowRight, CalendarClock, CircleAlert, Clock3, FileText, Settings, Users, Wallet } from 'lucide-react'
import Charts, { ClientBalances, PaymentOverview } from './charts'
import { balance, defaults, paid, parse, reminderMessage, sampleClients, sampleInvoices, status, tones } from './duelie'
import type { Format } from './ui'
import { Avatar, Badge, Logo, Panel } from './ui'

const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-5 font-semibold whitespace-nowrap'
const primary = `${button} border-brand bg-brand text-on-brand hover:bg-accent`
const secondary = `${button} border-line bg-surface text-ink hover:bg-canvas`

const money = (n: number) => new Intl.NumberFormat(defaults.region, { style: 'currency', currency: defaults.currency }).format(n)
const date = (s: string) => new Intl.DateTimeFormat(defaults.region, { month: 'short', day: 'numeric' }).format(parse(s))
const format: Format = { money, date, client: (id) => sampleClients.find((c) => c.id === id)! }

const links = [['Features', '#features'], ['How it works', '#how'], ['About', '#about']]
const basics = [
  { icon: Users, title: 'Clients', text: 'Add your clients and see their details alongside their invoices.' },
  { icon: FileText, title: 'Invoices', text: 'Create, edit and delete invoices with their own line items.' },
  { icon: CalendarClock, title: 'Follow-ups', text: 'Record when you last got in touch and plan the next date.' },
  { icon: Settings, title: 'Your defaults', text: 'Save your currency, region, payment terms and reminder tone.' },
]
const steps = [
  ['Create your account', 'Sign up with your email. Your data is kept separate from other users.'],
  ['Add an invoice', 'Pick or create a client, list the work and set a due date.'],
  ['Record payments', 'Log full or partial payments and see what is still outstanding.'],
  ['Follow up', 'Copy a reminder draft, send it yourself and set the next date.'],
]
const heading = 'text-3xl font-bold tracking-tight text-balance sm:text-4xl'
const section = 'mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6'
const tile = 'flex min-w-0 flex-col rounded-2xl border border-line p-6 transition-shadow duration-200 hover:shadow-[0_18px_40px_-24px_rgb(0_60_130/0.4)] sm:p-8'

export default function Landing() {
  return (
    <div className="min-h-screen bg-surface">
      <header className="sticky top-0 z-10 border-b border-line bg-surface/85 backdrop-blur-md">
        <nav aria-label="Main" className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-3 sm:px-6">
          <a href="/" className="mr-auto flex min-h-11 items-center gap-2 text-lg font-semibold md:mr-6">
            <Logo /> Duelie
          </a>
          <div className="mr-auto hidden md:flex">
            {links.map(([label, href]) => (
              <a key={href} href={href} className="inline-flex min-h-11 items-center px-3 font-medium text-muted hover:text-ink">{label}</a>
            ))}
          </div>
          <a href="/login?v=2" className="inline-flex min-h-11 items-center px-3 font-semibold hover:text-accent">Log in</a>
          <a href="/signup?v=2" className={primary}>Get started</a>
        </nav>
      </header>

      <main className="bg-[radial-gradient(70rem_36rem_at_75%_0%,rgb(0_113_227/0.13),transparent_70%)]">
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:py-24">
          <div className="animate-enter">
            <h1 className="text-4xl leading-[1.08] font-bold tracking-tight text-balance sm:text-6xl">
              Know who’s paying. <span className="text-brand">Know what needs attention.</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg text-muted">
              Invoice tracking and payment follow-up for freelancers and small businesses, without the weight of a full accounting tool.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="/signup?v=2" className={primary}>Get started <ArrowRight size={16} /></a>
              <a href="#features" className={secondary}>Learn more</a>
            </div>
          </div>
          <Preview />
        </section>

        <section id="features" className={section}>
          <h2 className={heading}>What you can do with Duelie</h2>
          <div className="mt-10 grid gap-4 lg:grid-cols-5">
            <Payments />
            <Drafts />
          </div>
          <ul className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {basics.map(({ icon: Icon, title, text }) => (
              <li key={title} className="border-t border-line pt-5">
                <Icon size={22} className="text-brand" aria-hidden="true" />
                <h3 className="mt-3 text-base font-semibold">{title}</h3>
                <p className="mt-1 text-muted">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <div className="bg-canvas">
          <section id="how" className={section}>
            <h2 className={heading}>From new invoice to follow-up</h2>
            <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map(([title, text], n) => (
                <li key={title}>
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand font-bold text-on-brand">{n + 1}</span>
                    {n < steps.length - 1 && <span aria-hidden="true" className="hidden h-px flex-1 bg-brand/25 lg:block" />}
                  </div>
                  <h3 className="mt-4 text-base font-semibold">{title}</h3>
                  <p className="mt-1 text-muted">{text}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <section className={section}>
          <h2 className={heading}>See where your money stands</h2>
          <p className="mt-3 mb-8 max-w-xl text-lg text-muted">Your dashboard charts what you’ve invoiced, what’s due and the status of each invoice.</p>
          <Charts invoices={sampleInvoices} format={format} />
          <div className="mb-4 grid gap-4 lg:grid-cols-[2fr_1fr]">
            <ClientBalances clients={sampleClients} invoices={sampleInvoices} format={format} />
            <PaymentOverview invoices={sampleInvoices} format={format} />
          </div>
          <p className="text-center text-xs text-muted">Shown with example data</p>
        </section>

        <section id="about" className="scroll-mt-20 border-t border-line">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 py-20 sm:px-6 lg:grid-cols-2">
            <h2 className={heading}>For people who still track payments by memory</h2>
            <div className="grid gap-4 text-lg text-muted">
              <p>Spreadsheets, notes and chat messages work until the clients and invoices pile up. Then it gets hard to remember who hasn’t paid and when to ask again.</p>
              <p>Duelie keeps invoice statuses and follow-ups in one place. It’s still in development, and it stays deliberately simple.</p>
            </div>
          </div>
        </section>

        <section className="px-4 pb-20 sm:px-6">
          <div className="mx-auto grid max-w-6xl justify-items-center gap-5 rounded-3xl bg-[linear-gradient(135deg,#0a1f3d,#0a4f9e_60%,#0071e3)] px-6 py-16 text-center text-white">
            <h2 className={heading}>Start with your next invoice</h2>
            <p className="max-w-md text-lg text-white/85">Create an account and see what needs your attention.</p>
            <a href="/signup?v=2" className={`${button} border-white bg-white text-ink hover:bg-canvas`}>Get started <ArrowRight size={16} /></a>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-canvas">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 sm:flex-row sm:justify-between sm:px-6">
          <div>
            <a href="/" className="flex items-center gap-2 text-lg font-semibold"><Logo /> Duelie</a>
            <p className="mt-3 text-muted">Know who’s paying. Know what needs attention.</p>
          </div>
          <div className="flex gap-16">
            <FooterLinks title="Explore" items={links} />
            <FooterLinks title="Account" items={[['Log in', '/login?v=2'], ['Sign up', '/signup?v=2']]} />
          </div>
        </div>
        <p className="border-t border-line py-5 text-center text-xs text-muted">© {new Date().getFullYear()} Duelie. All rights reserved.</p>
      </footer>
    </div>
  )
}

function FooterLinks({ title, items }: { title: string; items: string[][] }) {
  return (
    <div>
      <h2 className="font-semibold">{title}</h2>
      <ul className="mt-2">
        {items.map(([label, href]) => (
          <li key={href}><a href={href} className="inline-flex min-h-9 items-center text-muted hover:text-ink">{label}</a></li>
        ))}
      </ul>
    </div>
  )
}

function Payments() {
  // one partly paid and one fully paid sample invoice
  const rows = [sampleInvoices[4], sampleInvoices[2]]
  return (
    <article className={`${tile} lg:col-span-2`}>
      <h3 className="text-xl font-semibold">Track every payment</h3>
      <p className="mt-2 text-muted">Record part or all of what’s owed. Outstanding, overdue and paid stay up to date.</p>
      <ul className="mt-auto grid gap-6 pt-8">
        {rows.map((i) => (
          <li key={i.id}>
            <div className="flex items-center justify-between gap-3">
              <strong>{format.client(i.client).name}</strong>
              <Badge value={status(i)} />
            </div>
            <div aria-hidden="true" className="mt-3 h-2.5 overflow-hidden rounded-full bg-canvas">
              <div className="h-full rounded-full bg-brand" style={{ width: `${(paid(i) / (paid(i) + balance(i))) * 100}%` }} />
            </div>
            <p className="mt-2 flex justify-between gap-3 text-muted">
              <span>{money(paid(i))} paid</span>
              <span>{money(balance(i))} left</span>
            </p>
          </li>
        ))}
      </ul>
    </article>
  )
}

function Drafts() {
  const [tone, setTone] = useState(defaults.tone)
  const invoice = sampleInvoices[0]
  const client = format.client(invoice.client)
  const detail = `${invoice.number} has an outstanding balance of ${money(balance(invoice))} and was due on ${date(invoice.due)}.`
  return (
    <article className={`${tile} lg:col-span-3`}>
      <h3 className="text-xl font-semibold">Reminders in your tone</h3>
      <p className="mt-2 text-muted">Pick a tone, copy the draft and send it yourself. Duelie doesn’t send emails.</p>
      <div role="group" aria-label="Reminder tone" className="mt-5 flex gap-2">
        {tones.map((t) => (
          <button key={t} type="button" aria-pressed={t === tone} onClick={() => setTone(t)} className={`min-h-11 rounded-full px-4 font-semibold ${t === tone ? 'bg-brand text-on-brand' : 'bg-canvas text-muted hover:text-ink'}`}>{t}</button>
        ))}
      </div>
      <p className="mt-4 min-h-56 rounded-xl bg-canvas p-4 whitespace-pre-line">{reminderMessage(tone, client.name, detail, 1, 'Alex')}</p>
    </article>
  )
}

// A picture of the dashboard, built from the app's own components and sample data.
function Preview() {
  const open = sampleInvoices.filter((i) => balance(i) > 0)
  const sum = (rows: typeof open) => rows.reduce((n, i) => n + balance(i), 0)
  const stats = [
    { label: 'Total outstanding', value: money(sum(open)), Icon: Wallet, color: 'bg-blue-50 text-blue-700' },
    { label: 'Overdue amount', value: money(sum(open.filter((i) => status(i) === 'Overdue'))), Icon: CircleAlert, color: 'bg-red-50 text-red-700' },
    { label: 'Paid this month', value: money(sampleInvoices.reduce((n, i) => n + paid(i), 0)), Icon: ArrowDownLeft, color: 'bg-green-50 text-green-700' },
    { label: 'Follow-ups due today', value: '01', Icon: Clock3, color: 'bg-orange-50 text-orange-700' },
  ]
  return (
    <figure id="preview" className="min-w-0 scroll-mt-24 animate-enter">
      <div className="grid gap-3 rounded-3xl border border-line bg-canvas p-3 shadow-[0_30px_60px_-25px_rgb(0_60_130/0.35)] sm:p-4">
        <div className="grid grid-cols-2 gap-2 sm:gap-3">
          {stats.map(({ label, value, Icon, color }) => (
            <Panel key={label}>
              <div className="p-3">
                <p className="flex items-center justify-between gap-2 text-xs font-semibold">
                  {label}
                  <span className={`grid size-7 shrink-0 place-items-center rounded-full ${color}`}><Icon size={14} /></span>
                </p>
                <p className="truncate text-lg font-bold tracking-tight tabular-nums sm:text-2xl">{value}</p>
              </div>
            </Panel>
          ))}
        </div>
        <Panel>
          <h2 className="px-4 py-3 text-base font-bold">Needs attention</h2>
          <ul>
            {open.map((i) => {
              const client = sampleClients.find((c) => c.id === i.client)!
              return (
                <li key={i.id} className="flex items-center gap-3 border-t border-line px-4 py-3">
                  <Avatar name={client.name} color={client.color} />
                  <div className="min-w-0 flex-1">
                    <strong className="block truncate">{client.name}</strong>
                    <span className="block truncate text-muted">{i.number} · Due {date(i.due)}</span>
                  </div>
                  <div className="text-right">
                    <strong className="block tabular-nums">{money(balance(i))}</strong>
                    <Badge value={status(i)} />
                  </div>
                </li>
              )
            })}
          </ul>
        </Panel>
      </div>
      <figcaption className="mt-3 text-center text-xs text-muted">Preview with example data</figcaption>
    </figure>
  )
}
