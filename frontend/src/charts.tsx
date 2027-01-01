import {
  active,
  balance,
  day,
  status,
  today,
  total,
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
