import { Wallet } from "lucide-react";
import {
  active,
  balance,
  day,
  paid,
  status,
  today,
  total,
  type Client,
  type Invoice,
} from "./duelie";
import { Panel, type Format } from "./ui";

function Chart({
  title,
  value,
  note,
  children,
}: {
  title: string;
  value: string;
  note: string;
  children: React.ReactNode;
}) {
  return (
    <Panel>
      <div className="p-5">
        <h2 className="text-base font-semibold">{title}</h2>
        <p className="text-[28px] font-bold tracking-tight tabular-nums">
          {value}
        </p>
        <p className="mb-4 text-muted">{note}</p>
        {children}
      </div>
    </Panel>
  );
}

export default function Charts({
  invoices,
  format,
}: {
  invoices: Invoice[];
  format: Format;
}) {
  const issued = invoices.filter((i) => !i.draft);
  const dates = [...new Set(issued.map((i) => i.due))].sort();
  const amounts = dates.map((d) =>
    issued.filter((i) => i.due === d).reduce((n, i) => n + total(i), 0),
  );
  const max = Math.max(1, ...amounts);
  const points = amounts.map((n, i) => [
    amounts.length > 1 ? (i / (amounts.length - 1)) * 300 : 150,
    118 - (n / max) * 110,
  ]);
  const line = points.map((p) => p.join(",")).join(" ");

  const open = invoices.filter(active);
  const week = day(7);
  const aging = [
    {
      label: "Overdue",
      color: "bg-red-500",
      rows: open.filter((i) => i.due < today),
    },
    {
      label: "Today",
      color: "bg-orange-400",
      rows: open.filter((i) => i.due === today),
    },
    {
      label: "7 days",
      color: "bg-brand",
      rows: open.filter((i) => i.due > today && i.due <= week),
    },
    {
      label: "Later",
      color: "bg-sky-300",
      rows: open.filter((i) => i.due > week),
    },
  ].map((x) => ({ ...x, sum: x.rows.reduce((n, i) => n + balance(i), 0) }));
  const agingMax = Math.max(1, ...aging.map((x) => x.sum));

  const statuses = [
    "Paid",
    "Pending",
    "Partial",
    "Due today",
    "Overdue",
    "Draft",
  ]
    .map((label) => ({
      label,
      count: invoices.filter((i) => status(i) === label).length,
    }))
    .filter((x) => x.count);

  return (
    <section aria-label="Graphs" className="mb-4 grid gap-4 lg:grid-cols-3">
      <Chart
        title="Invoiced by due date"
        value={format.money(issued.reduce((n, i) => n + total(i), 0))}
        note="All issued invoices"
      >
        <svg
          viewBox="0 0 300 120"
          preserveAspectRatio="none"
          className="h-[130px] w-full animate-fade"
          role="img"
          aria-label={dates
            .map((d, i) => `${format.date(d)}: ${format.money(amounts[i])}`)
            .join(", ")}
        >
          {[8, 63, 118].map((y) => (
            <line
              key={y}
              x1="0"
              x2="300"
              y1={y}
              y2={y}
              stroke="var(--color-line)"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {points.length > 1 && (
            <polygon
              points={`0,118 ${line} 300,118`}
              fill="var(--color-brand)"
              opacity="0.12"
            />
          )}
          <polyline
            points={line}
            fill="none"
            stroke="var(--color-brand)"
            strokeWidth="2"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <div
          aria-hidden="true"
          className="mt-1 flex justify-between text-xs text-muted"
        >
          {dates.length > 0 && (
            <>
              <span>{format.date(dates[0])}</span>
              <span>{format.date(dates[dates.length - 1])}</span>
            </>
          )}
        </div>
      </Chart>
      <Chart
        title="Receivables by due time"
        value={format.money(open.reduce((n, i) => n + balance(i), 0))}
        note="Unpaid balance"
      >
        <ul className="flex gap-3">
          {aging.map((x) => (
            <li
              key={x.label}
              title={format.money(x.sum)}
              className="min-w-0 flex-1 text-center text-xs text-muted"
            >
              <span className="flex h-[130px] flex-col justify-end border-b border-line">
                <span
                  aria-hidden="true"
                  className={`origin-bottom animate-grow rounded-t ${x.color}`}
                  style={{ height: `${(x.sum / agingMax) * 100}%` }}
                />
              </span>
              <span className="mt-1 block truncate">{x.label}</span>
              <span className="sr-only">{format.money(x.sum)}</span>
            </li>
          ))}
        </ul>
      </Chart>
      <Chart
        title="Invoice status"
        value={String(invoices.length)}
        note="Total invoices"
      >
        <ul className="grid gap-2.5">
          {statuses.map((x) => (
            <li
              key={x.label}
              className="grid grid-cols-[72px_1fr_20px] items-center gap-2 text-xs"
            >
              <span className="text-muted">{x.label}</span>
              <span
                aria-hidden="true"
                className="h-2 overflow-hidden rounded-full bg-canvas"
              >
                <span
                  className="block h-full rounded-full bg-brand"
                  style={{ width: `${(x.count / invoices.length) * 100}%` }}
                />
              </span>
              <strong className="text-right">{x.count}</strong>
            </li>
          ))}
        </ul>
      </Chart>
    </section>
  );
}

export function ClientBalances({
  clients,
  invoices,
  format,
}: {
  clients: Client[];
  invoices: Invoice[];
  format: Format;
}) {
  const attention = invoices.filter(active);
  const outstanding = attention.reduce((n, i) => n + balance(i), 0);
  return (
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
  );
}

export function PaymentOverview({
  invoices,
  format,
}: {
  invoices: Invoice[];
  format: Format;
}) {
  const outstanding = invoices.filter(active).reduce((n, i) => n + balance(i), 0);
  const collected = invoices.reduce((n, i) => n + paid(i), 0);
  const percent =
    collected + outstanding
      ? Math.round((collected / (collected + outstanding)) * 100)
      : 0;
  return (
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
  );
}
