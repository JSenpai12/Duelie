import { LogOut } from "lucide-react";
import { supabase } from "./auth";
import { useEffect, useState, useRef } from "react";
import {
  ArrowDown,
  ArrowDownLeft,
  ArrowDownUp,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Check,
  ChevronDown,
  CircleAlert,
  Clock3,
  Ellipsis,
  FileText,
  LayoutGrid,
  Menu,
  Plus,
  Search,
  Send,
  Settings,
  Users,
  Wallet,
  X,
} from "lucide-react";
import {
  active,
  balance,
  day,
  defaults,
  initials,
  late,
  paid,
  parse,
  status,
  today,
  total,
  Preferences,
  type Client,
  type Invoice,
} from "./duelie";

import { Action, Avatar, Badge, Empty, Panel, field, type Format } from "./ui";
import Charts from "./charts";
import {
  ClientForm,
  InvoiceDetails,
  InvoiceForm,
  PreferencesForm,
  Reminder,
  Sheet,
} from "./workflows";

import {
  getClients,
  getInvoices,
  createClient,
  postInvoice,
  deleteInvoice,
  getProfile,
  saveProfile,
} from "./api";
const navigation = [
  { title: "Dashboard", icon: LayoutGrid },
  { title: "Invoices", icon: FileText },
  { title: "Clients", icon: Users },
  { title: "Follow-ups", icon: Send },
  { title: "Settings", icon: Settings },
] as const;
type Page = (typeof navigation)[number]["title"];
type Modal =
  | { kind: "new" | "client" | "notifications" | "account" }
  | { kind: "details" | "edit" | "reminder"; id: string };
const attentionFilters = ["All", "Due Today", "Overdue", "Upcoming"];
const invoiceFilters = ["All invoices", "Paid", "Unpaid", "Overdue", "Draft"];
const attentionDate = (i: Invoice) => i.next || i.due;
const matchesAttention = (i: Invoice, f: string) =>
  f === "All" ||
  (f === "Due Today" && attentionDate(i) === today) ||
  (f === "Overdue" && i.due < today) ||
  (f === "Upcoming" && attentionDate(i) > today);

export default function App({
  name,
  email,
  saved,
}: {
  name: string;
  email: string;
  saved?: object;
}) {
  const [page, setPage] = useState<Page>("Dashboard");
  const [clients, setClients] = useState<Client[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [prefs, setPrefs] = useState({ ...defaults, name, email, ...saved });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  useEffect(() => {
    Promise.all([getClients(), getInvoices(), getProfile()])
      .then(([c, i, p]) => {
        setClients(c);
        setInvoices(i);
        if (!p) return;
        setPrefs((cur) => ({
          ...cur,
          ...p,
          name: p.name || cur.name,
          email: p.email || cur.email,
        }));
      })
      .catch((err) => {
        console.error(err);
        setLoadError(true);
      })
      .finally(() => setLoading(false));
  }, []);
  const [drawer, setDrawer] = useState(false);
  const [modal, setModal] = useState<Modal | null>(null);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [attentionFilter, setAttentionFilter] = useState("All");
  const [invoiceFilter, setInvoiceFilter] = useState("All invoices");
  const [clientId, setClientId] = useState("");
  const [notice, setNotice] = useState("");
  const [sort, setSort] = useState<{ key: string; asc: boolean } | null>(null);
  function go(p: Page) {
    setPage(p);
    setDrawer(false);
    setClientId("");
    setQuery("");
    setSearchOpen(false);
    window.scrollTo(0, 0);
  }
  function notify(text: string) {
    setNotice(text);
  }
  // New clients still being saved, so their invoice can wait for them
  const pending = useRef(new Map<string, Promise<void>>());

  function addClient(c: Client) {
    setClients((prev) => [...prev, c]);
    const request = createClient(c);
    pending.current.set(c.id, request);
    request.catch((err) => {
      console.error(err);
      setClients((prev) => prev.filter((x) => x.id !== c.id));
      alert("Could not save the client.");
    });
  }

  function saveInvoice(i: Invoice) {
    setInvoices((prev) =>
      prev.some((x) => x.id === i.id)
        ? prev.map((x) => (x.id === i.id ? i : x))
        : [i, ...prev],
    );
    (pending.current.get(i.client) ?? Promise.resolve())
      .then(() => postInvoice(i))
      .catch((err) => {
        console.error(err);
        alert("Could not save the invoice.");
      });
  }

  const client = (id: string): Client =>
    clients.find((c) => c.id === id) ?? {
      id,
      name: "Unknown client",
      company: "",
      email: "",
      color: "#999999",
    };
  const format: Format = {
    money: (n, compact = false) =>
      new Intl.NumberFormat(prefs.region, {
        style: "currency",
        currency: prefs.currency,
        minimumFractionDigits: compact && Number.isInteger(n) ? 0 : 2,
        maximumFractionDigits: 2,
      }).format(n),
    date: (s, long = false) =>
      s
        ? new Intl.DateTimeFormat(
            prefs.region,
            long
              ? {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                }
              : { month: "short", day: "numeric" },
          ).format(parse(s))
        : "—",
    client,
  };
  const matches = (i: Invoice) =>
    `${i.number} ${client(i.client).name}`
      .toLowerCase()
      .includes(query.trim().toLowerCase());
  const searchResults = invoices.filter(matches);
  const attention = invoices
    .filter(active)
    .sort(
      (a, b) =>
        attentionDate(a).localeCompare(attentionDate(b)) ||
        a.due.localeCompare(b.due),
    );
  const outstanding = attention.reduce((n, i) => n + balance(i), 0);
  const overdue = attention.filter((i) => i.due < today);
  const overdueTotal = overdue.reduce((n, i) => n + balance(i), 0);
  const dueToday = attention.filter((i) => attentionDate(i) === today);
  const paidMonth = invoices
    .flatMap((i) => i.payments)
    .filter((p) => p.date.startsWith(today.slice(0, 7)))
    .reduce((n, p) => n + p.amount, 0);
  const collected = invoices.reduce((n, i) => n + paid(i), 0);
  const percent =
    collected + outstanding
      ? Math.round((collected / (collected + outstanding)) * 100)
      : 0;
  const selected =
    modal && "id" in modal
      ? invoices.find((i) => i.id === modal.id)
      : undefined;
  const selectedClient = clients.find((c) => c.id === clientId);
  const invoiceRows = searchResults.filter(
    (i) =>
      invoiceFilter === "All invoices" ||
      (invoiceFilter === "Unpaid" ? active(i) : status(i) === invoiceFilter),
  );
  const getSort = (i: Invoice, key: string) =>
    ({
      number: i.number,
      client: client(i.client).name,
      issue: i.issue,
      due: i.due,
      total: total(i),
      paid: paid(i),
      balance: balance(i),
      status: status(i),
    })[key] ?? "";
  if (sort)
    invoiceRows.sort((a, b) => {
      const x = getSort(a, sort.key),
        y = getSort(b, sort.key);
      return (
        (typeof x === "number" && typeof y === "number"
          ? x - y
          : String(x).localeCompare(String(y))) * (sort.asc ? 1 : -1)
      );
    });
  const open = (id: string) => {
    setModal({ kind: "details", id });
    setSearchOpen(false);
  };
  const remind = (id: string) => setModal({ kind: "reminder", id });
  const groups = [
    {
      title: "Needs Attention Today",
      list: attention.filter((i) => attentionDate(i) === today),
    },
    {
      title: "Overdue Follow-ups",
      list: attention.filter((i) => attentionDate(i) < today),
    },
    {
      title: "Upcoming Follow-ups",
      list: attention.filter((i) => attentionDate(i) > today && !i.awaiting),
    },
    {
      title: "Waiting for Client Response",
      list: attention.filter((i) => attentionDate(i) > today && i.awaiting),
    },
  ];
  const month = new Intl.DateTimeFormat(prefs.region, { month: "long" }).format(
    parse(today),
  );
  return (
    <div className="min-h-screen">
      <Sheet open={drawer} onClose={() => setDrawer(false)} title="Navigation">
        <Nav page={page} go={go} count={dueToday.length} />
      </Sheet>
      <div>
        <header className="sticky top-0 z-10 flex min-h-[60px] flex-wrap items-center gap-x-2 gap-y-2 bg-canvas px-3 py-2 sm:flex-nowrap sm:px-6">
          <button
            onClick={() => go("Dashboard")}
            className="flex min-h-11 flex-1 items-center gap-2 text-lg font-semibold"
          >
            <Logo /> Duelie
          </button>
          <div className="relative order-last w-full sm:order-none sm:w-[220px] xl:w-[244px]">
            <Search
              className="pointer-events-none absolute top-3.5 left-3 text-muted"
              size={17}
            />
            <input
              aria-label="Search invoices or clients"
              value={query}
              onFocus={() => setSearchOpen(true)}
              onBlur={() => setSearchOpen(false)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setSearchOpen(false);
                if (e.key === "Enter") {
                  setPage("Invoices");
                  setInvoiceFilter("All invoices");
                  setSearchOpen(false);
                }
              }}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchOpen(true);
              }}
              placeholder="Search anything..."
              className={`${field} !rounded-full pl-9`}
            />
            {searchOpen && query.trim() && page !== "Invoices" && (
              <div className="absolute top-full right-0 left-0 mt-2 animate-enter rounded-2xl border border-line bg-solid p-2 shadow-lg">
                {searchResults.length ? (
                  searchResults.slice(0, 5).map((i) => (
                    <button
                      key={i.id}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => open(i.id)}
                      className="block min-h-11 w-full rounded-lg px-2 text-left hover:bg-canvas"
                    >
                      {client(i.client).name}{" "}
                      <span className="text-muted">{i.number}</span>
                    </button>
                  ))
                ) : (
                  <p className="p-2 text-muted">No matching invoices.</p>
                )}
              </div>
            )}
          </div>
          <button
            aria-label="Notifications"
            className="relative grid size-11 shrink-0 place-items-center rounded-full text-ink hover:bg-surface"
            onClick={() => setModal({ kind: "notifications" })}
          >
            <Bell size={18} />
            {dueToday.length > 0 && (
              <span className="absolute top-2.5 right-2.5 size-2 rounded-full border border-solid bg-red-500" />
            )}
          </button>
          <button
            aria-label="Open navigation"
            className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-surface"
            onClick={() => setDrawer(true)}
          >
            <Menu size={22} />
          </button>
          <button
            onClick={() => setModal({ kind: "account" })}
            className="flex min-h-11 shrink-0 items-center gap-2 text-left"
            aria-label="Your workspace"
          >
            <Avatar name={prefs.name} color="bg-blue-100 text-blue-800" small />
            <span className="hidden leading-tight md:block">
              <span className="block font-medium">{prefs.name}</span>
              <span className="block text-xs text-muted">Demo workspace</span>
            </span>
          </button>
        </header>

        <main className="mx-auto max-w-[1360px] px-3 pt-4 pb-10 sm:px-6">
          <div key={page + clientId} className="animate-enter">
            {page === "Dashboard" && (
              <>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h1 className="text-[28px] font-bold tracking-tight sm:text-[34px]">
                      Payment Monitoring
                    </h1>
                    <p className="text-muted">
                      Welcome back, {prefs.name.trim().split(/\s+/)[0]} ·{" "}
                      {format.date(today, true)}
                    </p>
                  </div>
                  <Action primary onClick={() => setModal({ kind: "new" })}>
                    <Plus size={17} /> New Invoice
                  </Action>
                </div>
                <section
                  aria-label="Payment summary"
                  className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
                >
                  {[
                    {
                      label: "Total outstanding",
                      value: format.money(outstanding),
                      note: `${attention.length} unpaid invoice${attention.length === 1 ? "" : "s"}`,
                      Icon: Wallet,
                      color: "bg-blue-50 text-blue-700",
                      action: () => {
                        go("Invoices");
                        setInvoiceFilter("Unpaid");
                      },
                    },
                    {
                      label: "Overdue amount",
                      value: format.money(overdueTotal),
                      note: `${overdue.length} past due`,
                      Icon: CircleAlert,
                      color: "bg-red-50 text-red-700",
                      action: () => {
                        go("Invoices");
                        setInvoiceFilter("Overdue");
                      },
                    },
                    {
                      label: "Paid this month",
                      value: format.money(paidMonth),
                      note: `Collected in ${month}`,
                      Icon: ArrowDownLeft,
                      color: "bg-green-50 text-green-700",
                      action: () => {
                        go("Invoices");
                        setInvoiceFilter("Paid");
                      },
                    },
                    {
                      label: "Follow-ups due today",
                      value: String(dueToday.length).padStart(2, "0"),
                      note: dueToday.length
                        ? "Ready for your review"
                        : "You’re all caught up",
                      Icon: Clock3,
                      color: "bg-orange-50 text-orange-700",
                      action: () => go("Follow-ups"),
                    },
                  ].map(({ label, value, note, Icon, color, action }) => (
                    <button
                      onClick={action}
                      key={label}
                      className="min-w-0 rounded-2xl bg-surface p-4 text-left shadow-[0_1px_8px_rgb(0_0_0/0.08)] hover:bg-canvas"
                    >
                      <span className="flex items-center justify-between gap-2 font-semibold">
                        {label}
                        <span
                          className={`grid size-8 shrink-0 place-items-center rounded-full ${color}`}
                        >
                          <Icon size={16} />
                        </span>
                      </span>
                      <span className="mt-2 block text-[30px] leading-tight font-bold tracking-tight tabular-nums">
                        {value}
                      </span>
                      <span className="block text-muted">{note}</span>
                    </button>
                  ))}
                </section>
                <Charts invoices={invoices} format={format} />
                <div className="mb-4 grid gap-4 xl:grid-cols-3">
                  <div className="flex min-w-0 flex-col gap-4 xl:col-span-2">
                    <Panel>
                      <div className="px-4 pt-4 sm:px-5">
                        <div className="flex flex-wrap items-start justify-between gap-x-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <h2 className="font-display text-[22px] font-bold tracking-tight">
                                Needs attention
                              </h2>
                              <span className="rounded-full bg-brand/20 px-2 py-0.5 text-xs font-bold text-accent">
                                {attention.length}
                              </span>
                            </div>
                            <p className="mt-1 text-muted">
                              Prioritized invoices that could use a nudge.
                            </p>
                          </div>
                          <button
                            onClick={() => go("Follow-ups")}
                            className="flex min-h-11 items-center gap-1.5 font-semibold text-accent hover:underline"
                          >
                            View queue <ArrowRight size={15} />
                          </button>
                        </div>
                        <div className="mt-3">
                          <Filters
                            items={attentionFilters}
                            selected={attentionFilter}
                            change={setAttentionFilter}
                          />
                        </div>
                      </div>
                      <AttentionList
                        rows={attention
                          .filter((i) => matchesAttention(i, attentionFilter))
                          .slice(0, 3)}
                        format={format}
                        open={open}
                        remind={remind}
                      />
                    </Panel>
                    <div className="flex-1 [&>section]:h-full">
                      <Panel>
                        <div className="px-5 py-4">
                          <h2 className="text-[22px] font-bold tracking-tight">
                            Recent payments
                          </h2>
                          <p className="mt-1 text-muted">
                            {format.money(collected)} collected so far
                          </p>
                        </div>
                        {collected ? (
                          <ul>
                            {invoices
                              .flatMap((i) =>
                                i.payments.map((p, n) => ({
                                  ...p,
                                  invoice: i,
                                  key: `${i.id}-${n}`,
                                })),
                              )
                              .sort((a, b) => b.date.localeCompare(a.date))
                              .slice(0, 4)
                              .map((p) => {
                                const c = client(p.invoice.client);
                                return (
                                  <li
                                    key={p.key}
                                    className="border-t border-line"
                                  >
                                    <button
                                      onClick={() => open(p.invoice.id)}
                                      className="flex w-full items-center gap-3 px-5 py-3 text-left hover:bg-canvas"
                                    >
                                      <Avatar name={c.name} color={c.color} />
                                      <span className="min-w-0 flex-1">
                                        <strong className="block break-words">
                                          {c.name}
                                        </strong>
                                        <span className="block text-muted">
                                          {p.invoice.number} ·{" "}
                                          {format.date(p.date)}
                                        </span>
                                      </span>
                                      <strong className="text-green-700 tabular-nums">
                                        +{format.money(p.amount)}
                                      </strong>
                                    </button>
                                  </li>
                                );
                              })}
                          </ul>
                        ) : (
                          <Empty text="No payments recorded yet." />
                        )}
                      </Panel>
                    </div>
                  </div>
                  <div className="grid min-w-0 gap-4">
                    <Panel>
                      <div className="p-5">
                        <h2 className="text-base font-semibold">
                          Outstanding by client
                        </h2>
                        <p className="text-[28px] font-bold tracking-tight tabular-nums">
                          {format.money(outstanding)}
                        </p>
                        <p className="text-muted">Total</p>
                        <ul className="mt-4 flex h-[170px] gap-3 border-b border-line">
                          {clients.map((c) => {
                            const owed = attention
                              .filter((i) => i.client === c.id)
                              .reduce((n, i) => n + balance(i), 0);
                            const max = Math.max(
                              1,
                              ...clients.map((x) =>
                                attention
                                  .filter((i) => i.client === x.id)
                                  .reduce((n, i) => n + balance(i), 0),
                              ),
                            );
                            return (
                              <li
                                key={c.id}
                                title={`${c.name}: ${format.money(owed)}`}
                                className="flex min-w-0 flex-1 flex-col justify-end"
                              >
                                <span className="sr-only">
                                  {c.name}: {format.money(owed)}
                                </span>
                                <span
                                  aria-hidden="true"
                                  className="origin-bottom animate-grow rounded-t bg-brand"
                                  style={{ height: `${(owed / max) * 100}%` }}
                                />
                              </li>
                            );
                          })}
                        </ul>
                        <div
                          aria-hidden="true"
                          className="mt-1 flex gap-3 text-center text-xs text-muted"
                        >
                          {clients.map((c) => (
                            <span
                              key={c.id}
                              className="min-w-0 flex-1 truncate"
                            >
                              {c.name.split(" ")[0]}
                            </span>
                          ))}
                        </div>
                      </div>
                    </Panel>
                    <Panel>
                      <div className="flex items-start justify-between px-5 pt-4">
                        <div>
                          <h2 className="font-display text-[22px] font-bold tracking-tight">
                            Payment overview
                          </h2>
                          <p className="mt-1 text-muted">
                            Across all active and paid invoices
                          </p>
                        </div>
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-canvas text-muted">
                          <Wallet size={17} />
                        </span>
                      </div>
                      <div className="relative mx-auto my-4 grid size-[144px] place-items-center">
                        <svg
                          className="absolute inset-0 size-full -rotate-90"
                          viewBox="0 0 144 144"
                          aria-hidden="true"
                        >
                          <circle
                            cx="72"
                            cy="72"
                            r="61"
                            fill="none"
                            stroke="#e5e5ea"
                            strokeWidth="13"
                          />
                          <circle
                            cx="72"
                            cy="72"
                            r="61"
                            fill="none"
                            stroke="#0071e3"
                            strokeWidth="13"
                            strokeLinecap="round"
                            pathLength="100"
                            strokeDasharray={`${percent} ${100 - percent}`}
                            visibility={percent ? "visible" : "hidden"}
                          />
                        </svg>
                        <div className="text-center">
                          <p className="font-display text-[31px] font-bold tracking-tight">
                            {percent}%
                          </p>
                          <p className="text-muted">Collected</p>
                        </div>
                      </div>
                      <div className="space-y-2.5 border-t border-line px-5 py-3.5">
                        {[
                          {
                            name: "Collected",
                            n: collected,
                            color: "bg-brand",
                          },
                          {
                            name: "Outstanding",
                            n: outstanding,
                            color: "bg-gray-200",
                          },
                        ].map((x) => (
                          <div
                            className="flex items-center gap-2.5"
                            key={x.name}
                          >
                            <span
                              className={`size-2.5 rounded-full ${x.color}`}
                            />
                            <span className="flex-1 text-muted">{x.name}</span>
                            <strong>{format.money(x.n)}</strong>
                          </div>
                        ))}
                      </div>
                    </Panel>
                  </div>
                </div>
                <Panel>
                  <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5">
                    <div>
                      <h2 className="font-display text-[22px] font-bold tracking-tight">
                        Recent invoices
                      </h2>
                      <p className="mt-0.5 text-muted">
                        A quick look at your latest invoice activity.
                      </p>
                    </div>
                    <Action
                      onClick={() => {
                        go("Invoices");
                        setInvoiceFilter("All invoices");
                      }}
                    >
                      View all invoices <ArrowRight size={16} />
                    </Action>
                  </div>
                  <InvoiceTable
                    rows={[...invoices]
                      .sort((a, b) => activity(b).localeCompare(activity(a)))
                      .slice(0, 4)}
                    format={format}
                    open={open}
                  />
                </Panel>
              </>
            )}

            {page === "Invoices" && (
              <>
                <PageTitle
                  title="Invoices"
                  description="Track balances, manage invoices, and record payments."
                >
                  <Action primary onClick={() => setModal({ kind: "new" })}>
                    <Plus size={17} /> New Invoice
                  </Action>
                </PageTitle>
                <Panel>
                  <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5">
                    <Filters
                      items={invoiceFilters}
                      selected={invoiceFilter}
                      change={setInvoiceFilter}
                    />
                    <input
                      className={`${field} sm:max-w-64`}
                      aria-label="Search invoices"
                      placeholder="Search by client or number"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </div>
                  <InvoiceTable
                    rows={invoiceRows}
                    format={format}
                    open={open}
                    full
                    sort={sort}
                    onSort={(key) =>
                      setSort({
                        key,
                        asc: sort?.key === key ? !sort.asc : true,
                      })
                    }
                  />
                </Panel>
              </>
            )}

            {page === "Follow-ups" && (
              <>
                <PageTitle
                  title="Follow-ups"
                  description="Prepare reminders, log contact, and decide when to check in again."
                />
                <div className="grid gap-4">
                  {groups.map(({ title, list }) => (
                    <Panel key={title}>
                      <div className="flex items-center gap-2 px-5 py-4">
                        <h2 className="font-display text-[21px] font-bold tracking-tight">
                          {title}
                        </h2>
                        <span className="rounded-full bg-brand/20 px-2 py-0.5 text-xs font-bold text-accent">
                          {list.length}
                        </span>
                      </div>
                      <AttentionList
                        rows={list}
                        format={format}
                        open={open}
                        remind={remind}
                      />
                    </Panel>
                  ))}
                </div>
              </>
            )}

            {page === "Clients" &&
              (selectedClient ? (
                <>
                  <button
                    className="mb-3 flex min-h-11 items-center gap-2 font-semibold text-accent"
                    onClick={() => setClientId("")}
                  >
                    <ArrowLeft size={16} /> All clients
                  </button>
                  <PageTitle
                    title={selectedClient.name}
                    description={[selectedClient.company, selectedClient.email]
                      .filter(Boolean)
                      .join(" · ")}
                  />
                  <Panel>
                    <div className="px-5 py-4">
                      <h2 className="font-display text-xl font-bold">
                        Invoice history
                      </h2>
                      <p className="mt-1 text-muted">
                        {format.money(
                          attention
                            .filter((i) => i.client === clientId)
                            .reduce((n, i) => n + balance(i), 0),
                        )}{" "}
                        outstanding
                      </p>
                    </div>
                    <InvoiceTable
                      rows={invoices.filter((i) => i.client === clientId)}
                      format={format}
                      open={open}
                    />
                  </Panel>
                  <div className="mt-4">
                    <Panel>
                      <div className="px-5 py-4 font-display text-xl font-bold">
                        Payment history
                      </div>
                      {invoices
                        .filter((i) => i.client === clientId)
                        .flatMap((i) =>
                          i.payments.map((p, ix) => (
                            <div
                              key={`${i.id}-${ix}`}
                              className="flex justify-between gap-3 border-t border-line px-5 py-3"
                            >
                              <span>
                                {i.number} · {format.date(p.date)}
                              </span>
                              <strong>{format.money(p.amount)}</strong>
                            </div>
                          )),
                        )
                        .concat(
                          !invoices.some(
                            (i) => i.client === clientId && i.payments.length,
                          )
                            ? [
                                <Empty
                                  key="empty"
                                  text="No payments recorded yet."
                                />,
                              ]
                            : [],
                        )}
                    </Panel>
                  </div>
                </>
              ) : (
                <>
                  <PageTitle
                    title="Clients"
                    description="Client contact details, invoices, and balances in one place."
                  >
                    <Action
                      primary
                      onClick={() => setModal({ kind: "client" })}
                    >
                      <Plus size={17} /> Add Client
                    </Action>
                  </PageTitle>
                  <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
                    {clients
                      .filter(
                        (c) =>
                          !query ||
                          `${c.name} ${c.company} ${c.email}`
                            .toLowerCase()
                            .includes(query.toLowerCase()),
                      )
                      .map((c) => {
                        const rows = invoices.filter((i) => i.client === c.id);
                        const last = rows.map(activity).sort().at(-1);
                        return (
                          <Panel key={c.id}>
                            <button
                              onClick={() => setClientId(c.id)}
                              className="block w-full rounded-2xl p-5 text-left hover:bg-canvas"
                            >
                              <div className="flex items-center gap-3">
                                <Avatar name={c.name} color={c.color} />
                                <div className="min-w-0 flex-1">
                                  <h2 className="font-display text-lg font-bold">
                                    {c.name}
                                  </h2>
                                  <p className="break-words text-muted">
                                    {c.company || c.email}
                                  </p>
                                </div>
                                <ArrowUpRight
                                  size={17}
                                  className="text-accent"
                                />
                              </div>
                              <p className="mt-3 break-words text-muted">
                                {c.email}
                              </p>
                              <div className="mt-4 flex flex-wrap justify-between gap-2 border-t border-line pt-3">
                                <span>
                                  {rows.length} invoices ·{" "}
                                  {last ? format.date(last) : "No activity"}
                                </span>
                                <strong>
                                  {format.money(
                                    rows
                                      .filter(active)
                                      .reduce((n, i) => n + balance(i), 0),
                                  )}{" "}
                                  outstanding
                                </strong>
                              </div>
                            </button>
                          </Panel>
                        );
                      })}
                  </div>
                  {!clients.some(
                    (c) =>
                      !query ||
                      `${c.name} ${c.company} ${c.email}`
                        .toLowerCase()
                        .includes(query.toLowerCase()),
                  ) && (
                    <Panel>
                      <Empty text="No matching clients." />
                    </Panel>
                  )}
                </>
              ))}

            {page === "Settings" && (
              <>
                <PageTitle
                  title="Settings"
                  description="Make Duelie work the way you do."
                />
                <PreferencesForm
                  key={JSON.stringify(prefs)}
                  prefs={prefs}
                  save={(p) => {
                    saveProfile(p)
                      .then(async () => {
                        setPrefs(p);
                        notify("Settings saved.");
                        const { error } = await supabase.auth.updateUser({
                          data: { name: p.name, prefs: p },
                        });
                        if (error) console.error(error);
                      })
                      .catch((err) => {
                        console.error(err);
                        alert("Could not save your settings.");
                      });
                  }}
                />
              </>
            )}
          </div>
        </main>
      </div>
      {notice && (
        <div
          role="status"
          className="animate-enter fixed right-4 bottom-4 z-[70] flex max-w-[calc(100%-2rem)] items-center gap-2 rounded-full border border-line bg-solid py-1 pr-1 pl-4 font-semibold shadow-lg"
        >
          <Check size={17} className="shrink-0 text-green-700" />
          {notice}
          <button
            onClick={() => setNotice("")}
            aria-label="Dismiss notification"
            className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-canvas"
          >
            <X size={16} />
          </button>
        </div>
      )}
      {modal && (
        <Sheet
          open
          onClose={() => setModal(null)}
          title={
            {
              new: "New invoice",
              edit: "Edit invoice",
              details: selected?.number || "Invoice details",
              reminder: "Prepare reminder",
              client: "Add client",
              notifications: "Notifications",
              account: "Your workspace",
            }[modal.kind]
          }
        >
          {(modal.kind === "new" || modal.kind === "edit") && (
            <InvoiceForm
              key={modal.kind + selected?.id}
              invoice={selected}
              invoices={invoices}
              clients={clients}
              prefs={prefs}
              format={format}
              addClient={addClient}
              save={(i) => {
                saveInvoice(i);
                setModal({ kind: "details", id: i.id });
                notify(i.draft ? "Draft saved." : "Invoice saved.");
              }}
            />
          )}
          {modal.kind === "details" && selected && (
            <InvoiceDetails
              key={selected.id}
              invoice={selected}
              format={format}
              edit={() => setModal({ kind: "edit", id: selected.id })}
              remind={() => remind(selected.id)}
              update={(i) => {
                saveInvoice(i);
                notify("Invoice updated.");
              }}

              remove={() => {
                const id = selected.id;
                setModal(null);
                deleteInvoice(id)
                  .then(() => {
                    setInvoices((p) => p.filter((i) => i.id !== id));
                    notify("Invoice deleted.");
                  })
                  .catch((err) => {
                    console.error(err);
                    alert("Could not delete the invoice.");
                  });
              }}
            />
          )}
          {modal.kind === "reminder" && selected && (
            <Reminder
              key={selected.id}
              invoice={selected}
              prefs={prefs}
              format={format}
              save={(i) => {
                saveInvoice(i);
                setModal(null);
                notify("Contact logged and next follow-up scheduled.");
              }}
            />
          )}
          {modal.kind === "client" && (
            <ClientForm
              save={(c) => {
                addClient(c);
                setModal(null);
                notify("Client added.");
              }}
            />
          )}
          {modal.kind === "notifications" && (
            <AttentionList
              rows={dueToday}
              format={format}
              open={open}
              remind={remind}
            />
          )}
          {modal.kind === "account" && (
            <div className="grid gap-4">
              <div className="flex items-center gap-3">
                <Avatar name={prefs.name} color="bg-blue-100 text-blue-800" />
                <div>
                  <strong>{prefs.name}</strong>
                  <p className="text-muted">{prefs.email}</p>
                </div>
              </div>
              <p className="rounded-xl border border-line bg-canvas p-3 text-muted">
                <strong className="block text-accent">Demo workspace</strong>
                Changes last for this session.
              </p>
              <Action
                onClick={() => {
                  setModal(null);
                  go("Settings");
                }}
              >
                <Settings size={17} /> Account settings
              </Action>
              <button
                type="button"
                onClick={() => setConfirmLogout(true)}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-line bg-surface px-3 font-semibold hover:bg-canvas"
              >
                <LogOut size={17} /> Log Out
              </button>
              {confirmLogout && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                  <div
                    role="dialog"
                    aria-modal="true"
                    className="grid w-full max-w-sm gap-8 rounded-xl border border-line bg-surface p-5"
                  >
                    <strong>Are you sure you want to log out?</strong>
                    <div className="flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setConfirmLogout(false)}
                        className="min-h-11 rounded-full border border-line px-4 font-semibold hover:bg-canvas"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => supabase.auth.signOut()}
                        className="min-h-11 rounded-full bg-red-600 px-4 font-semibold text-white hover:bg-red-700"
                      >
                        Log Out
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </Sheet>
      )}
      {(loading || loadError) && (
        <div
          role="status"
          className="fixed inset-0 z-[100] grid place-items-center bg-white/30 backdrop-blur-md"
        >
          <div className="flex items-center gap-3 rounded-xl border border-line bg-solid px-6 py-4 font-semibold shadow-xl">
            {loading ? (
              <>
                <span className="size-5 animate-spin rounded-full border-2 border-accent border-t-transparent" />
                Loading…
              </>
            ) : (
              <>
                Couldn’t load your data.
                <button
                  className="text-accent underline"
                  onClick={() => window.location.reload()}
                >
                  Retry
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Logo() {
  return (
    <span className="grid size-9 place-items-center rounded-full bg-brand text-on-brand">
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M6 5h6.2a7 7 0 1 1 0 14H6v-4h5.9a3 3 0 1 0 0-6H6z"
          fill="currentColor"
        />
        <path d="M3 11h6v2H3z" fill="#cfe4ff" />
      </svg>
    </span>
  );
}
function Nav({
  page,
  go,
  count,
  compact,
}: {
  page: Page;
  go: (p: Page) => void;
  count: number;
  compact?: boolean;
}) {
  return (
    <nav aria-label="Workspace" className="space-y-1">
      {navigation.map(({ title, icon: Icon }) => (
        <button
          key={title}
          onClick={() => go(title)}
          aria-current={page === title ? "page" : undefined}
          aria-label={compact ? title : undefined}
          title={compact ? title : undefined}
          className={`relative flex min-h-11 items-center rounded-full ${compact ? "w-11 justify-center" : "w-full gap-3 px-4 text-left"} ${page === title ? "bg-brand font-bold text-on-brand" : "font-medium text-muted hover:bg-canvas"}`}
        >
          <Icon size={18} />
          {!compact && <span className="flex-1">{title}</span>}
          {title === "Follow-ups" && count > 0 && (
            <span
              className={`rounded-full bg-solid px-1.5 text-xs leading-5 font-bold text-accent ${compact ? "absolute -top-0.5 -right-0.5" : ""}`}
            >
              {count}
            </span>
          )}
        </button>
      ))}
    </nav>
  );
}
function PageTitle({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div>
        <h1 className="font-display text-[34px] font-bold tracking-tight">
          {title}
        </h1>
        <p className="mt-1 text-muted">{description}</p>
      </div>
      {children}
    </div>
  );
}
function Filters({
  items,
  selected,
  change,
}: {
  items: string[];
  selected: string;
  change: (s: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5" aria-label="Filters">
      {items.map((s) => (
        <button
          key={s}
          onClick={() => change(s)}
          aria-pressed={selected === s}
          className={`min-h-11 rounded-lg px-3 font-semibold ${selected === s ? "bg-brand/20 text-accent" : "text-muted hover:bg-canvas"}`}
        >
          {s}
        </button>
      ))}
    </div>
  );
}
function AttentionList({
  rows,
  format,
  open,
  remind,
}: {
  rows: Invoice[];
  format: Format;
  open: (s: string) => void;
  remind: (s: string) => void;
}) {
  if (!rows.length) return <Empty text="No follow-ups in this view." />;
  return (
    <ul className="mt-2">
      {rows.map((i) => {
        const c = format.client(i.client);
        return (
          <li
            key={i.id}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 border-t border-line px-4 py-2.5 sm:px-5"
          >
            <button
              onClick={() => open(i.id)}
              className="flex min-h-11 min-w-0 items-center gap-2.5 rounded-lg text-left hover:text-accent"
            >
              <Avatar name={c.name} color={c.color} />
              <span className="min-w-0">
                <strong className="block break-words">{c.name}</strong>
                <span className="block text-muted">
                  {i.number} · {late(i.due) ? `${late(i.due)}d overdue · ` : ""}
                  Due {format.date(i.due)}
                </span>
              </span>
            </button>
            <div className="text-right">
              <strong className="block tabular-nums">
                {format.money(balance(i))}
              </strong>
              <div className="mt-0.5">
                <Badge value={status(i)} />
              </div>
            </div>
            <p className="col-span-2 text-muted sm:col-span-1 sm:pl-[46px]">
              Last contact: {format.date(i.contact)}{" "}
              <span className="mx-0.5">·</span> Next:{" "}
              {attentionDate(i) === today
                ? "Today"
                : format.date(attentionDate(i))}
            </p>
            <div className="col-span-2 flex justify-end sm:col-span-1">
              <button
                onClick={() => remind(i.id)}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-1 font-semibold whitespace-nowrap text-accent hover:underline"
              >
                <Send size={14} /> Prepare reminder
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
function activity(i: Invoice) {
  return (
    [i.issue, i.contact, ...i.payments.map((p) => p.date)].sort().at(-1) ||
    i.issue
  );
}
function InvoiceTable({
  rows,
  format,
  open,
  full,
  sort,
  onSort,
}: {
  rows: Invoice[];
  format: Format;
  open: (s: string) => void;
  full?: boolean;
  sort?: { key: string; asc: boolean } | null;
  onSort?: (key: string) => void;
}) {
  if (!rows.length) return <Empty text="No invoices match this view." />;
  const cols = full
    ? [
        ["number", "Invoice"],
        ["client", "Client"],
        ["issue", "Issued"],
        ["due", "Due date"],
        ["total", "Total"],
        ["paid", "Paid"],
        ["balance", "Balance"],
        ["status", "Status"],
      ]
    : [
        ["client", "Client"],
        ["number", "Invoice"],
        ["total", "Amount"],
        ["due", "Due date"],
        ["status", "Status"],
      ];
  const tableBreakpoint = full ? "xl:block" : "md:block";
  return (
    <>
      <div className={`hidden ${tableBreakpoint}`}>
        <table className="w-full text-left">
          <thead className="border-y border-line bg-canvas text-muted">
            <tr>
              {cols.map(([key, label]) => (
                <th
                  key={key}
                  aria-sort={
                    sort?.key === key
                      ? sort.asc
                        ? "ascending"
                        : "descending"
                      : undefined
                  }
                  className="px-2 font-semibold first:pl-5"
                >
                  {onSort ? (
                    <button
                      onClick={() => onSort(key)}
                      className="flex min-h-11 items-center gap-1"
                    >
                      {label}
                      {sort?.key === key ? (
                        <ArrowDown
                          size={13}
                          className={sort.asc ? "rotate-180" : ""}
                        />
                      ) : (
                        <ArrowDownUp size={12} />
                      )}
                    </button>
                  ) : (
                    <span className="inline-flex min-h-11 items-center">
                      {label}
                    </span>
                  )}
                </th>
              ))}
              <th className="pr-3">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((i) => {
              const c = format.client(i.client);
              const values: Record<string, React.ReactNode> = {
                client: (
                  <span className="flex items-center gap-2">
                    <Avatar name={c.name} color={c.color} small />
                    {c.name}
                  </span>
                ),
                number: (
                  <button
                    onClick={() => open(i.id)}
                    className="min-h-11 rounded px-0.5 font-semibold text-accent hover:underline"
                  >
                    {i.number}
                  </button>
                ),
                issue: format.date(i.issue),
                due: format.date(i.due),
                total: format.money(total(i)),
                paid: format.money(paid(i)),
                balance: format.money(balance(i)),
                status: <Badge value={status(i)} />,
              };
              return (
                <tr
                  key={i.id}
                  className="border-b border-line last:border-0 hover:bg-canvas"
                >
                  {cols.map(([key]) => (
                    <td key={key} className="px-2 py-1 first:pl-5">
                      {values[key]}
                    </td>
                  ))}
                  <td className="pr-3 text-right">
                    <button
                      onClick={() => open(i.id)}
                      aria-label={`Manage ${i.number}`}
                      className="inline-grid size-11 place-items-center rounded-lg text-muted hover:bg-canvas"
                    >
                      <Ellipsis size={19} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className={full ? "xl:hidden" : "md:hidden"}>
        {full && onSort && (
          <label className="flex items-center gap-2 px-4 pb-3 text-muted">
            Sort by{" "}
            <select
              className={`${field} max-w-44`}
              value={sort?.key || ""}
              onChange={(e) => onSort(e.target.value)}
            >
              <option value="" disabled>
                Select column
              </option>
              {cols.map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
            <button
              className="grid size-11 shrink-0 place-items-center rounded-lg border border-line"
              onClick={() => onSort(sort?.key || "number")}
              aria-label="Reverse sort direction"
            >
              <ChevronDown
                size={17}
                className={sort?.asc ? "rotate-180" : ""}
              />
            </button>
          </label>
        )}
        {rows.map((i) => {
          const c = format.client(i.client);
          return (
            <div
              key={i.id}
              className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-3"
            >
              <button
                onClick={() => open(i.id)}
                className="flex min-h-11 items-center gap-2 text-left"
              >
                <Avatar name={c.name} color={c.color} />
                <span>
                  <strong className="block">{c.name}</strong>
                  <span className="text-accent">{i.number}</span>
                </span>
              </button>
              <div className="text-right">
                <strong className="block">{format.money(total(i))}</strong>
                <Badge value={status(i)} />
              </div>
              <p className="basis-full text-muted">
                Due {format.date(i.due)}
                {full &&
                  ` · Issued ${format.date(i.issue)} · Paid ${format.money(paid(i))} · Balance ${format.money(balance(i))}`}
              </p>
            </div>
          );
        })}
      </div>
    </>
  );
}
