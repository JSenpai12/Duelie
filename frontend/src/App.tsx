import { useState } from 'react'
import { ArrowDown, ArrowDownLeft, ArrowDownUp, ArrowLeft, ArrowRight, ArrowUpRight, Bell, CalendarDays, Check, ChevronDown, ChevronsUpDown, CircleAlert, Clock3, Ellipsis, FileText, LayoutGrid, Menu, Plus, Search, Send, Settings, Users, Wallet, X } from 'lucide-react'
import { active, balance, day, defaults, initials, late, paid, parse, sampleClients, sampleInvoices, status, today, total, type Client, type Invoice } from './duelie'
import { Action, Avatar, Badge, Empty, HeroArt, Panel, field, type Format } from './ui'
import { ClientForm, InvoiceDetails, InvoiceForm, PreferencesForm, Reminder, Sheet } from './workflows'

const navigation = [
  { title: 'Dashboard', icon: LayoutGrid }, { title: 'Invoices', icon: FileText }, { title: 'Clients', icon: Users },
  { title: 'Follow-ups', icon: Send }, { title: 'Settings', icon: Settings },
] as const
type Page = typeof navigation[number]['title']
type Modal = { kind: 'new' | 'client' | 'notifications' | 'account' } | { kind: 'details' | 'edit' | 'reminder'; id: string }
const attentionFilters = ['All', 'Due Today', 'Overdue', 'Upcoming']
const invoiceFilters = ['All invoices', 'Paid', 'Unpaid', 'Overdue', 'Draft']
const attentionDate = (i: Invoice) => i.next || i.due
const matchesAttention = (i: Invoice, f: string) => f === 'All' || (f === 'Due Today' && attentionDate(i) === today) || (f === 'Overdue' && i.due < today) || (f === 'Upcoming' && attentionDate(i) > today)

export default function App() {
  const [page, setPage] = useState<Page>('Dashboard')
  const [invoices, setInvoices] = useState(sampleInvoices)
  const [clients, setClients] = useState(sampleClients)
  const [prefs, setPrefs] = useState(defaults)
  const [drawer, setDrawer] = useState(false)
  const [modal, setModal] = useState<Modal | null>(null)
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [attentionFilter, setAttentionFilter] = useState('All')
  const [invoiceFilter, setInvoiceFilter] = useState('All invoices')
  const [clientId, setClientId] = useState('')
  const [notice, setNotice] = useState('')
  const [sort, setSort] = useState<{ key: string; asc: boolean } | null>(null)
  function go(p: Page) { setPage(p); setDrawer(false); setClientId(''); setQuery(''); setSearchOpen(false); window.scrollTo(0, 0) }
  function notify(text: string) { setNotice(text) }
  function saveInvoice(i: Invoice) {
    setInvoices(prev => prev.some(x => x.id === i.id) ? prev.map(x => x.id === i.id ? i : x) : [i, ...prev])
  }
  const client = (id: string) => clients.find(c => c.id === id)!
  const format: Format = {
    money: (n, compact = false) => new Intl.NumberFormat(prefs.region, { style: 'currency', currency: prefs.currency, minimumFractionDigits: compact && Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }).format(n),
    date: (s, long = false) => s ? new Intl.DateTimeFormat(prefs.region, long ? { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' } : { month: 'short', day: 'numeric' }).format(parse(s)) : '—',
    client,
  }
  const matches = (i: Invoice) => `${i.number} ${client(i.client).name}`.toLowerCase().includes(query.trim().toLowerCase())
  const searchResults = invoices.filter(matches)
  const attention = invoices.filter(active).sort((a, b) => attentionDate(a).localeCompare(attentionDate(b)) || a.due.localeCompare(b.due))
  const outstanding = attention.reduce((n, i) => n + balance(i), 0)
  const overdue = attention.filter(i => i.due < today)
  const overdueTotal = overdue.reduce((n, i) => n + balance(i), 0)
  const dueToday = attention.filter(i => attentionDate(i) === today)
  const paidMonth = invoices.flatMap(i => i.payments).filter(p => p.date.startsWith(today.slice(0, 7))).reduce((n, p) => n + p.amount, 0)
  const collected = invoices.reduce((n, i) => n + paid(i), 0)
  const percent = collected + outstanding ? Math.round(collected / (collected + outstanding) * 100) : 0
  const selected = modal && 'id' in modal ? invoices.find(i => i.id === modal.id) : undefined
  const selectedClient = clients.find(c => c.id === clientId)
  const invoiceRows = searchResults.filter(i => invoiceFilter === 'All invoices' || (invoiceFilter === 'Unpaid' ? active(i) : status(i) === invoiceFilter))
  const getSort = (i: Invoice, key: string) => ({ number: i.number, client: client(i.client).name, issue: i.issue, due: i.due, total: total(i), paid: paid(i), balance: balance(i), status: status(i) })[key] ?? ''
  if (sort) invoiceRows.sort((a, b) => { const x = getSort(a, sort.key), y = getSort(b, sort.key); return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))) * (sort.asc ? 1 : -1) })
  const open = (id: string) => { setModal({ kind: 'details', id }); setSearchOpen(false) }
  const remind = (id: string) => setModal({ kind: 'reminder', id })
  const groups = [
    { title: 'Needs Attention Today', list: attention.filter(i => attentionDate(i) === today) },
    { title: 'Overdue Follow-ups', list: attention.filter(i => attentionDate(i) < today) },
    { title: 'Upcoming Follow-ups', list: attention.filter(i => attentionDate(i) > today && !i.awaiting) },
    { title: 'Waiting for Client Response', list: attention.filter(i => attentionDate(i) > today && i.awaiting) },
  ]
  const month = new Intl.DateTimeFormat(prefs.region, { month: 'long' }).format(parse(today))
  return (
    <div className="min-h-screen">
      <Sheet open={drawer} onClose={() => setDrawer(false)} title="Navigation" side="left">
        <Nav page={page} go={go} count={dueToday.length} />
      </Sheet>
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[220px] flex-col border-r border-line bg-white lg:flex xl:w-[234px]">
        <button onClick={() => go('Dashboard')} className="mx-6 mt-6 flex min-h-11 items-center gap-3 self-start"><Logo/><span className="font-display text-[25px] font-extrabold tracking-[-.06em]">Duelie<span className="text-accent">.</span></span></button>
        <div className="mt-11 px-4"><Nav page={page} go={go} count={dueToday.length}/></div>
        <div className="mt-auto px-4 pb-4">
          <div className="mb-4 rounded-xl border border-[#eee8ff] bg-[#f8f5ff] px-3.5 py-3.5"><div className="mb-1 flex items-center gap-2 font-semibold text-[#5439b0]"><span className="size-2 rounded-full bg-[#7659da]"/> Demo workspace</div><p className="leading-5 text-muted">Changes last for this session.</p></div>
          <button onClick={() => setModal({ kind: 'account' })} className="flex min-h-14 w-full items-center gap-2.5 rounded-lg border-t border-line px-1 text-left hover:bg-canvas"><Avatar name={prefs.name} color="bg-[#eadff9] text-[#56398b]"/><span className="min-w-0 flex-1"><span className="block truncate font-semibold">{prefs.name}</span><span className="block truncate text-muted">Personal workspace</span></span><ChevronsUpDown size={15} className="shrink-0 text-muted"/></button>
        </div>
      </aside>
      <div className="lg:ml-[220px] xl:ml-[234px]">
        <header className="sticky top-0 z-10 flex min-h-[69px] flex-wrap items-center gap-x-3 gap-y-2 border-b border-line bg-white px-4 py-2 sm:px-7 lg:flex-nowrap xl:px-8">
          <button className="grid size-11 place-items-center rounded-lg hover:bg-canvas lg:hidden" aria-label="Open navigation" onClick={() => setDrawer(true)}><Menu size={22}/></button>
          <div className="flex flex-1 items-center gap-2 font-semibold"><span className="hidden font-normal text-muted sm:inline">Workspace</span><span className="hidden text-[#a29caf] sm:inline">/</span>{page}</div>
          <div className="relative order-last w-full sm:order-none sm:w-[220px] xl:w-[244px]">
            <Search className="pointer-events-none absolute top-3.5 left-3 text-muted" size={17}/>
            <input aria-label="Search invoices or clients" value={query} onFocus={() => setSearchOpen(true)} onBlur={() => setSearchOpen(false)} onKeyDown={e => { if (e.key === 'Escape') setSearchOpen(false); if (e.key === 'Enter') { setPage('Invoices'); setInvoiceFilter('All invoices'); setSearchOpen(false) } }} onChange={e => { setQuery(e.target.value); setSearchOpen(true) }} placeholder="Search anything..." className={`${field} bg-canvas pl-9`}/>
            {searchOpen && query.trim() && page !== 'Invoices' && <div className="absolute top-full right-0 left-0 mt-2 rounded-xl border border-line bg-white p-2 shadow-lg">{searchResults.length ? searchResults.slice(0, 5).map(i => <button key={i.id} onMouseDown={e => e.preventDefault()} onClick={() => open(i.id)} className="block min-h-11 w-full rounded-lg px-2 text-left hover:bg-canvas">{client(i.client).name} <span className="text-muted">{i.number}</span></button>) : <p className="p-2 text-muted">No matching invoices.</p>}</div>}
          </div>
          <button aria-label="Notifications" className="relative grid size-11 shrink-0 place-items-center rounded-lg border border-line text-muted hover:bg-canvas" onClick={() => setModal({ kind: 'notifications' })}><Bell size={18}/>{dueToday.length > 0 && <span className="absolute top-2.5 right-2.5 size-2 rounded-full border border-white bg-[#7957e7]"/>}</button>
          <Action primary onClick={() => setModal({ kind: 'new' })}><Plus size={17}/> New Invoice</Action>
        </header>

        <main className="mx-auto max-w-[1630px] px-4 pt-6 pb-10 sm:px-7 xl:px-8">
          {page === 'Dashboard' && <>
            <section className="relative isolate mb-5 flex min-h-[180px] items-center overflow-hidden rounded-[18px] border border-[#e7ddfc] bg-[#eee7fc] px-5 py-6 sm:px-7">
              <HeroArt/>
              <div className="relative z-10 max-w-[630px]">
                <div className="mb-2.5 flex items-center gap-2 font-semibold text-[#5c4694]"><CalendarDays size={15}/>{format.date(today, true)}</div>
                <h1 className="font-display text-[30px] leading-tight font-extrabold tracking-[-.055em] sm:text-[38px]">Welcome back, {prefs.name.trim().split(/\s+/)[0]}<span className="text-accent">.</span></h1>
                <p className="mt-2 text-[#51466a]">Know who's paying. Know what needs attention.</p>
                <button onClick={() => go('Follow-ups')} className="mt-3 inline-flex min-h-11 items-center gap-2 font-bold text-[#5135a6] hover:underline">Review follow-ups <ArrowRight size={16}/></button>
              </div>
            </section>
            <section aria-label="Payment summary" className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {[
                { label: 'Total outstanding', value: format.money(outstanding), note: `${attention.length} unpaid invoice${attention.length === 1 ? '' : 's'}`, Icon: Wallet, color: 'bg-[#eee8ff] text-[#6243c3]', action: () => { go('Invoices'); setInvoiceFilter('Unpaid') } },
                { label: 'Overdue amount', value: format.money(overdueTotal), note: `${overdue.length} past due`, Icon: CircleAlert, color: 'bg-[#fcebec] text-[#ab3047]', action: () => { go('Invoices'); setInvoiceFilter('Overdue') } },
                { label: 'Paid this month', value: format.money(paidMonth), note: `Collected in ${month}`, Icon: ArrowDownLeft, color: 'bg-[#e4f6ee] text-[#177357]', action: () => { go('Invoices'); setInvoiceFilter('Paid') } },
                { label: 'Follow-ups due today', value: String(dueToday.length).padStart(2, '0'), note: dueToday.length ? 'Ready for your review' : 'You’re all caught up', Icon: Clock3, color: 'bg-[#fff2dd] text-[#8f5516]', action: () => go('Follow-ups') },
              ].map(({ label, value, note, Icon, color, action }) => <button onClick={action} key={label} className="min-w-0 rounded-[15px] border border-line bg-white p-4 text-left shadow-[0_2px_4px_#27213d04] hover:border-[#cfc1f4]"><div className="mb-3 flex items-center gap-2.5"><span className={`grid size-9 shrink-0 place-items-center rounded-[10px] ${color}`}><Icon size={18}/></span><span className="flex-1 font-medium text-muted">{label}</span><ArrowUpRight className="shrink-0 text-[#716780]" size={15}/></div><div className="font-display text-[26px] font-extrabold tracking-[-.05em] tabular-nums">{value}</div><p className="mt-1 text-muted">{note}</p></button>)}
            </section>
            <div className="mb-5 grid items-start gap-4 xl:grid-cols-[minmax(0,2.1fr)_minmax(270px,1fr)]">
              <Panel>
                <div className="px-4 pt-4 sm:px-5"><div className="flex flex-wrap items-start justify-between gap-x-2"><div><div className="flex items-center gap-2"><h2 className="font-display text-[22px] font-extrabold tracking-tight">Needs attention</h2><span className="rounded-full bg-[#eee8ff] px-2 py-0.5 text-xs font-bold text-[#5a3dbb]">{attention.length}</span></div><p className="mt-1 text-muted">Prioritized invoices that could use a nudge.</p></div><button onClick={() => go('Follow-ups')} className="flex min-h-11 items-center gap-1.5 font-semibold text-accent hover:underline">View queue <ArrowRight size={15}/></button></div>
                  <div className="mt-3"><Filters items={attentionFilters} selected={attentionFilter} change={setAttentionFilter}/></div>
                </div>
                <AttentionList rows={attention.filter(i => matchesAttention(i, attentionFilter)).slice(0, 3)} format={format} open={open} remind={remind}/>
              </Panel>
              <Panel>
                <div className="flex items-start justify-between px-5 pt-4"><div><h2 className="font-display text-[22px] font-extrabold tracking-tight">Payment overview</h2><p className="mt-1 text-muted">Across all active and paid invoices</p></div><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-canvas text-muted"><Wallet size={17}/></span></div>
                <div className="relative mx-auto my-4 grid size-[144px] place-items-center">
                  <svg className="absolute inset-0 size-full -rotate-90" viewBox="0 0 144 144" aria-hidden="true"><circle cx="72" cy="72" r="61" fill="none" stroke="#ebe4ff" strokeWidth="13"/><circle cx="72" cy="72" r="61" fill="none" stroke="#7053db" strokeWidth="13" strokeLinecap="round" pathLength="100" strokeDasharray={`${percent} ${100 - percent}`} visibility={percent ? 'visible' : 'hidden'}/></svg>
                  <div className="text-center"><p className="font-display text-[31px] font-extrabold tracking-tight">{percent}%</p><p className="text-muted">Collected</p></div>
                </div>
                <div className="space-y-2.5 border-t border-line px-5 py-3.5">{[{ name: 'Collected', n: collected, color: 'bg-[#7053db]' }, { name: 'Outstanding', n: outstanding, color: 'bg-[#e5d9ff]' }].map(x => <div className="flex items-center gap-2.5" key={x.name}><span className={`size-2.5 rounded-full ${x.color}`}/><span className="flex-1 text-muted">{x.name}</span><strong>{format.money(x.n)}</strong></div>)}</div>
              </Panel>
            </div>
            <Panel><div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5"><div><h2 className="font-display text-[22px] font-extrabold tracking-tight">Recent invoices</h2><p className="mt-0.5 text-muted">A quick look at your latest invoice activity.</p></div><Action onClick={() => { go('Invoices'); setInvoiceFilter('All invoices') }}>View all invoices <ArrowRight size={16}/></Action></div>
              <InvoiceTable rows={[...invoices].sort((a, b) => activity(b).localeCompare(activity(a))).slice(0, 4)} format={format} open={open}/>
            </Panel>
          </>}

          {page === 'Invoices' && <>
            <PageTitle title="Invoices" description="Track balances, manage invoices, and record payments."><Action primary onClick={() => setModal({ kind: 'new' })}><Plus size={17}/> New Invoice</Action></PageTitle>
            <Panel><div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5"><Filters items={invoiceFilters} selected={invoiceFilter} change={setInvoiceFilter}/><input className={`${field} sm:max-w-64`} aria-label="Search invoices" placeholder="Search by client or number" value={query} onChange={e => setQuery(e.target.value)}/></div><InvoiceTable rows={invoiceRows} format={format} open={open} full sort={sort} onSort={key => setSort({ key, asc: sort?.key === key ? !sort.asc : true })}/></Panel>
          </>}

          {page === 'Follow-ups' && <>
            <PageTitle title="Follow-ups" description="Prepare reminders, log contact, and decide when to check in again."/>
            <div className="grid gap-4">{groups.map(({ title, list }) => <Panel key={title}><div className="flex items-center gap-2 px-5 py-4"><h2 className="font-display text-[21px] font-extrabold tracking-tight">{title}</h2><span className="rounded-full bg-[#eee8ff] px-2 py-0.5 text-xs font-bold text-accent">{list.length}</span></div><AttentionList rows={list} format={format} open={open} remind={remind}/></Panel>)}</div>
          </>}

          {page === 'Clients' && (selectedClient ? <>
            <button className="mb-3 flex min-h-11 items-center gap-2 font-semibold text-accent" onClick={() => setClientId('')}><ArrowLeft size={16}/> All clients</button>
            <PageTitle title={selectedClient.name} description={[selectedClient.company, selectedClient.email].filter(Boolean).join(' · ')}/>
            <Panel><div className="px-5 py-4"><h2 className="font-display text-xl font-extrabold">Invoice history</h2><p className="mt-1 text-muted">{format.money(attention.filter(i => i.client === clientId).reduce((n, i) => n + balance(i), 0))} outstanding</p></div><InvoiceTable rows={invoices.filter(i => i.client === clientId)} format={format} open={open}/></Panel>
            <div className="mt-4"><Panel><div className="px-5 py-4 font-display text-xl font-extrabold">Payment history</div>{invoices.filter(i => i.client === clientId).flatMap(i => i.payments.map((p, ix) => <div key={`${i.id}-${ix}`} className="flex justify-between gap-3 border-t border-line px-5 py-3"><span>{i.number} · {format.date(p.date)}</span><strong>{format.money(p.amount)}</strong></div>)).concat(!invoices.some(i => i.client === clientId && i.payments.length) ? [<Empty key="empty" text="No payments recorded yet."/>] : [])}</Panel></div>
          </> : <>
            <PageTitle title="Clients" description="Client contact details, invoices, and balances in one place."><Action primary onClick={() => setModal({ kind: 'client' })}><Plus size={17}/> Add Client</Action></PageTitle>
            <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">{clients.filter(c => !query || `${c.name} ${c.company} ${c.email}`.toLowerCase().includes(query.toLowerCase())).map(c => {
              const rows = invoices.filter(i => i.client === c.id); const last = rows.map(activity).sort().at(-1)
              return <Panel key={c.id}><button onClick={() => setClientId(c.id)} className="block w-full rounded-[15px] p-5 text-left hover:bg-[#faf8ff]"><div className="flex items-center gap-3"><Avatar name={c.name} color={c.color}/><div className="min-w-0 flex-1"><h2 className="font-display text-lg font-extrabold">{c.name}</h2><p className="break-words text-muted">{c.company || c.email}</p></div><ArrowUpRight size={17} className="text-accent"/></div><p className="mt-3 break-words text-muted">{c.email}</p><div className="mt-4 flex flex-wrap justify-between gap-2 border-t border-line pt-3"><span>{rows.length} invoices · {last ? format.date(last) : 'No activity'}</span><strong>{format.money(rows.filter(active).reduce((n, i) => n + balance(i), 0))} outstanding</strong></div></button></Panel>
            })}</div>
            {!clients.some(c => !query || `${c.name} ${c.company} ${c.email}`.toLowerCase().includes(query.toLowerCase())) && <Panel><Empty text="No matching clients."/></Panel>}
          </>)}

          {page === 'Settings' && <><PageTitle title="Settings" description="Make Duelie work the way you do."/><PreferencesForm prefs={prefs} save={p => { setPrefs(p); notify('Settings saved for this session.') }}/></>}
        </main>
      </div>
      {notice && <div role="status" className="fixed right-4 bottom-4 z-[70] flex max-w-[calc(100%-2rem)] items-center gap-2 rounded-xl border border-line bg-white py-1 pr-1 pl-4 font-semibold shadow-lg"><Check size={17} className="shrink-0 text-emerald-700"/>{notice}<button onClick={() => setNotice('')} aria-label="Dismiss notification" className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-canvas"><X size={16}/></button></div>}
      {modal && <Sheet open onClose={() => setModal(null)} title={{ new: 'New invoice', edit: 'Edit invoice', details: selected?.number || 'Invoice details', reminder: 'Prepare reminder', client: 'Add client', notifications: 'Notifications', account: 'Your workspace' }[modal.kind]}>
        {(modal.kind === 'new' || modal.kind === 'edit') && <InvoiceForm key={modal.kind + selected?.id} invoice={selected} invoices={invoices} clients={clients} prefs={prefs} format={format} addClient={c => setClients(prev => [...prev, c])} save={i => { saveInvoice(i); setModal({ kind: 'details', id: i.id }); notify(i.draft ? 'Draft saved.' : 'Invoice saved.') }}/>}
        {modal.kind === 'details' && selected && <InvoiceDetails key={selected.id} invoice={selected} format={format} edit={() => setModal({ kind: 'edit', id: selected.id })} remind={() => remind(selected.id)} update={i => { saveInvoice(i); notify('Invoice updated.') }} remove={() => { setInvoices(p => p.filter(i => i.id !== selected.id)); setModal(null); notify('Invoice deleted.') }}/>}
        {modal.kind === 'reminder' && selected && <Reminder key={selected.id} invoice={selected} prefs={prefs} format={format} save={i => { saveInvoice(i); setModal(null); notify('Contact logged and next follow-up scheduled.') }}/>}
        {modal.kind === 'client' && <ClientForm save={c => { setClients(prev => [...prev, c]); setModal(null); notify('Client added.') }}/>}
        {modal.kind === 'notifications' && <AttentionList rows={dueToday} format={format} open={open} remind={remind}/>}
        {modal.kind === 'account' && <div className="grid gap-4"><div className="flex items-center gap-3"><Avatar name={prefs.name} color="bg-violet-100 text-violet-800"/><div><strong>{prefs.name}</strong><p className="text-muted">{prefs.email}</p></div></div><Action onClick={() => { setModal(null); go('Settings') }}><Settings size={17}/> Account settings</Action></div>}
      </Sheet>}
    </div>
  )
}

function Logo() {
  return <span className="grid size-9 place-items-center rounded-[10px] bg-[#654ad0] text-white"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 5h6.2a7 7 0 1 1 0 14H6v-4h5.9a3 3 0 1 0 0-6H6z" fill="currentColor"/><path d="M3 11h6v2H3z" fill="#d8ccff"/></svg></span>
}
function Nav({ page, go, count }: { page: Page; go: (p: Page) => void; count: number }) {
  return <nav aria-label="Workspace" className="space-y-1"><p className="mb-2 px-3 text-xs font-bold tracking-[.13em] text-muted uppercase">Workspace</p>{navigation.map(({ title, icon: Icon }) => <button key={title} onClick={() => go(title)} aria-current={page === title ? 'page' : undefined} className={`relative flex min-h-11 w-full items-center gap-3 rounded-[9px] px-3 text-left ${page === title ? 'bg-[#efe9ff] font-bold text-[#563abb]' : 'font-medium text-muted hover:bg-canvas'}`}><Icon size={18}/><span className="flex-1">{title}</span>{title === 'Follow-ups' && count > 0 && <span className="rounded-md bg-[#eee8ff] px-1.5 text-xs leading-5 font-bold text-[#563abb]">{count}</span>}</button>)}</nav>
}
function PageTitle({ title, description, children }: { title: string; description: string; children?: React.ReactNode }) {
  return <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><h1 className="font-display text-[34px] font-extrabold tracking-tight">{title}</h1><p className="mt-1 text-muted">{description}</p></div>{children}</div>
}
function Filters({ items, selected, change }: { items: string[]; selected: string; change: (s: string) => void }) {
  return <div className="flex flex-wrap gap-1.5" aria-label="Filters">{items.map(s => <button key={s} onClick={() => change(s)} aria-pressed={selected === s} className={`min-h-11 rounded-lg px-3 font-semibold ${selected === s ? 'bg-[#eee8ff] text-[#563abb]' : 'text-muted hover:bg-canvas'}`}>{s}</button>)}</div>
}
function AttentionList({ rows, format, open, remind }: { rows: Invoice[]; format: Format; open: (s: string) => void; remind: (s: string) => void }) {
  if (!rows.length) return <Empty text="No follow-ups in this view."/>
  return <ul className="mt-2">{rows.map(i => {
    const c = format.client(i.client)
    return <li key={i.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 border-t border-line px-4 py-2.5 sm:px-5">
      <button onClick={() => open(i.id)} className="flex min-h-11 min-w-0 items-center gap-2.5 rounded-lg text-left hover:text-accent"><Avatar name={c.name} color={c.color}/><span className="min-w-0"><strong className="block break-words">{c.name}</strong><span className="block text-muted">{i.number} · {late(i.due) ? `${late(i.due)}d overdue · ` : ''}Due {format.date(i.due)}</span></span></button>
      <div className="text-right"><strong className="block tabular-nums">{format.money(balance(i))}</strong><div className="mt-0.5"><Badge value={status(i)}/></div></div>
      <p className="col-span-2 text-muted sm:col-span-1 sm:pl-[46px]">Last contact: {format.date(i.contact)} <span className="mx-0.5">·</span> Next: {attentionDate(i) === today ? 'Today' : format.date(attentionDate(i))}</p>
      <div className="col-span-2 flex justify-end sm:col-span-1"><button onClick={() => remind(i.id)} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-1 font-semibold whitespace-nowrap text-accent hover:underline"><Send size={14}/> Prepare reminder</button></div>
    </li>
  })}</ul>
}
function activity(i: Invoice) { return [i.issue, i.contact, ...i.payments.map(p => p.date)].sort().at(-1) || i.issue }
function InvoiceTable({ rows, format, open, full, sort, onSort }: { rows: Invoice[]; format: Format; open: (s: string) => void; full?: boolean; sort?: { key: string; asc: boolean } | null; onSort?: (key: string) => void }) {
  if (!rows.length) return <Empty text="No invoices match this view."/>
  const cols = full ? [['number', 'Invoice'], ['client', 'Client'], ['issue', 'Issued'], ['due', 'Due date'], ['total', 'Total'], ['paid', 'Paid'], ['balance', 'Balance'], ['status', 'Status']] : [['client', 'Client'], ['number', 'Invoice'], ['total', 'Amount'], ['due', 'Due date'], ['status', 'Status']]
  const tableBreakpoint = full ? 'xl:block' : 'md:block'
  return <>
    <div className={`hidden ${tableBreakpoint}`}><table className="w-full text-left"><thead className="border-y border-line bg-[#faf9fc] text-muted"><tr>{cols.map(([key, label]) => <th key={key} aria-sort={sort?.key === key ? sort.asc ? 'ascending' : 'descending' : undefined} className="px-2 font-semibold first:pl-5">{onSort ? <button onClick={() => onSort(key)} className="flex min-h-11 items-center gap-1">{label}{sort?.key === key ? <ArrowDown size={13} className={sort.asc ? 'rotate-180' : ''}/> : <ArrowDownUp size={12}/>}</button> : <span className="inline-flex min-h-11 items-center">{label}</span>}</th>)}<th className="pr-3"><span className="sr-only">Actions</span></th></tr></thead><tbody>{rows.map(i => {
      const c = format.client(i.client)
      const values: Record<string, React.ReactNode> = { client: <span className="flex items-center gap-2"><Avatar name={c.name} color={c.color} small/>{c.name}</span>, number: <button onClick={() => open(i.id)} className="min-h-11 rounded px-0.5 font-semibold text-accent hover:underline">{i.number}</button>, issue: format.date(i.issue), due: format.date(i.due), total: format.money(total(i)), paid: format.money(paid(i)), balance: format.money(balance(i)), status: <Badge value={status(i)}/> }
      return <tr key={i.id} className="border-b border-line last:border-0 hover:bg-[#fcfbff]">{cols.map(([key]) => <td key={key} className="px-2 py-1 first:pl-5">{values[key]}</td>)}<td className="pr-3 text-right"><button onClick={() => open(i.id)} aria-label={`Manage ${i.number}`} className="inline-grid size-11 place-items-center rounded-lg text-muted hover:bg-violet-50"><Ellipsis size={19}/></button></td></tr>
    })}</tbody></table></div>
    <div className={full ? 'xl:hidden' : 'md:hidden'}>{full && onSort && <label className="flex items-center gap-2 px-4 pb-3 text-muted">Sort by <select className={`${field} max-w-44`} value={sort?.key || ''} onChange={e => onSort(e.target.value)}><option value="" disabled>Select column</option>{cols.map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select><button className="grid size-11 shrink-0 place-items-center rounded-lg border border-line" onClick={() => onSort(sort?.key || 'number')} aria-label="Reverse sort direction"><ChevronDown size={17} className={sort?.asc ? 'rotate-180' : ''}/></button></label>}{rows.map(i => {
      const c = format.client(i.client)
      return <div key={i.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-3"><button onClick={() => open(i.id)} className="flex min-h-11 items-center gap-2 text-left"><Avatar name={c.name} color={c.color}/><span><strong className="block">{c.name}</strong><span className="text-accent">{i.number}</span></span></button><div className="text-right"><strong className="block">{format.money(total(i))}</strong><Badge value={status(i)}/></div><p className="basis-full text-muted">Due {format.date(i.due)}{full && ` · Issued ${format.date(i.issue)} · Paid ${format.money(paid(i))} · Balance ${format.money(balance(i))}`}</p></div>
    })}</div>
  </>
}
