import { useState, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowLeft,
  Check,
  Clipboard,
  CreditCard,
  FileText,
  Plus,
  Send,
  Trash2,
  X,
} from "lucide-react";
import {
  active,
  balance,
  cents,
  colors,
  day,
  late,
  paid,
  parse,
  status,
  today,
  tones,
  total,
  type Client,
  type Invoice,
  type Preferences,
} from "./duelie";
import { Action, Badge, Panel, field, type Format } from "./ui";

export function Sheet({
  open,
  title,
  onClose,
  children,
  side = "right",
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  side?: "left" | "right";
}) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/30 data-[state=open]:animate-fade data-[state=closed]:animate-fade-out" />
        <Dialog.Content
          aria-describedby={undefined}
          className={`fixed inset-y-0 z-50 flex w-full flex-col border-line bg-solid shadow-2xl ${side === "right" ? "right-0 max-w-[560px] border-l data-[state=open]:animate-from-right data-[state=closed]:animate-to-right" : "left-0 max-w-[310px] border-r data-[state=open]:animate-from-left data-[state=closed]:animate-to-left"}`}
        >
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
            <Dialog.Title className="font-display text-[24px] font-extrabold tracking-tight">
              {title}
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                className="grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-canvas"
                aria-label="Close panel"
              >
                <X size={20} />
              </button>
            </Dialog.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
            {children}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
function Label({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="grid min-w-0 gap-1.5 font-semibold">
      {label}
      <span className="min-w-0 font-normal">{children}</span>
    </label>
  );
}
function ErrorText({ text }: { text: string }) {
  return text ? (
    <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">
      {text}
    </p>
  ) : null;
}
const box = "rounded-xl border border-line bg-canvas p-4";
const clientRecord = (
  name: string,
  company: string,
  email: string,
): Client => ({
  id: crypto.randomUUID(),
  name: name.trim(),
  company: company.trim(),
  email: email.trim(),
  color: colors[0],
});

export function ClientForm({ save }: { save: (c: Client) => void }) {
  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        const d = new FormData(e.currentTarget);
        save(
          clientRecord(
            String(d.get("name")),
            String(d.get("company")),
            String(d.get("email")),
          ),
        );
      }}
    >
      <Label label="Client name">
        <input className={field} name="name" required pattern=".*\S.*" />
      </Label>
      <Label label="Company (optional)">
        <input className={field} name="company" />
      </Label>
      <Label label="Email address">
        <input className={field} name="email" type="email" required />
      </Label>
      <Action type="submit" primary className="justify-self-start">
        Add client
      </Action>
    </form>
  );
}

export function InvoiceForm({
  invoice,
  invoices,
  clients,
  prefs,
  format,
  addClient,
  save,
}: {
  invoice?: Invoice;
  invoices: Invoice[];
  clients: Client[];
  prefs: Preferences;
  format: Format;
  addClient: (c: Client) => void;
  save: (i: Invoice) => void;
}) {
  const nextNumber =
    Math.max(
      0,
      ...invoices.map((i) => Number(i.number.match(/^INV-(\d+)$/)?.[1] || 0)),
    ) + 1;
  const [record, setRecord] = useState<Invoice>(
    () =>
      invoice || {
        id: crypto.randomUUID(),
        number: `INV-${String(nextNumber).padStart(3, "0")}`,
        client: "",
        issue: today,
        due: day(prefs.terms),
        items: [{ description: "", quantity: 1, price: 0 }],
        notes: "",
        draft: false,
        payments: [],
        contact: "",
        next: "",
        awaiting: false,
      },
  );
  const [newClient, setNewClient] = useState({
    name: "",
    company: "",
    email: "",
  });
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(false);
  function patch<K extends keyof Invoice>(key: K, value: Invoice[K]) {
    setRecord((r) => ({ ...r, [key]: value }));
  }
  function validate() {
    if (!record.number.trim()) return "Please enter an invoice number.";
    if (
      invoices.some(
        (i) =>
          i.id !== record.id &&
          i.number.toLowerCase() === record.number.trim().toLowerCase(),
      )
    )
      return "That invoice number is already in use.";
    if (!record.client || (record.client === "new" && !newClient.name.trim()))
      return "Select a client or enter a new client.";
    if (record.due < record.issue)
      return "The due date cannot be before the issue date.";
    if (
      record.items.some(
        (i) =>
          !i.description.trim() ||
          !Number.isFinite(i.quantity) ||
          i.quantity <= 0 ||
          !Number.isFinite(i.price) ||
          i.price < 0,
      ) ||
      total(record) <= 0
    )
      return "Add descriptions and valid line items with a total above zero.";
    if (total(record) < paid(record))
      return "The invoice total cannot be lower than payments already recorded.";
    return "";
  }
  function finish(draft: boolean) {
    const err = validate();
    setError(err);
    if (err) return;
    let id = record.client;
    if (id === "new") {
      const c = clientRecord(
        newClient.name,
        newClient.company,
        newClient.email,
      );
      addClient(c);
      id = c.id;
    }
    save({ ...record, client: id, number: record.number.trim(), draft });
  }
  if (preview)
    return (
      <div className="grid gap-4">
        <button
          className="flex min-h-11 items-center gap-2 justify-self-start font-semibold text-accent"
          onClick={() => setPreview(false)}
        >
          <ArrowLeft size={17} /> Back to editing
        </button>
        <div className={box}>
          <div className="flex justify-between gap-3">
            <div>
              <p className="text-muted">Invoice preview</p>
              <h3 className="font-display text-2xl font-extrabold">
                {record.number}
              </h3>
            </div>
            <FileText className="text-accent" />
          </div>
          <p className="mt-3 font-semibold">
            {record.client === "new"
              ? newClient.name
              : format.client(record.client).name}
          </p>
          <p className="text-muted">
            Issued {format.date(record.issue)} · Due {format.date(record.due)}
          </p>
          <div className="mt-4 space-y-2">
            {record.items.map((i, n) => (
              <div
                key={n}
                className="flex justify-between gap-3 border-t border-line pt-2"
              >
                <span className="min-w-0 break-words">
                  {i.description} × {i.quantity}
                </span>
                <strong>{format.money(i.quantity * i.price)}</strong>
              </div>
            ))}
          </div>
          <div className="mt-4 grid gap-2 border-t border-line pt-3">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{format.money(total(record))}</span>
            </div>
            <div className="flex justify-between font-bold">
              <span>Total</span>
              <span>{format.money(total(record))}</span>
            </div>
          </div>
          {record.notes && (
            <p className="mt-4 whitespace-pre-wrap text-muted">
              {record.notes}
            </p>
          )}
        </div>
        <ErrorText text={error} />
        <div className="flex flex-wrap gap-2">
          {!record.payments.length && (
            <Action onClick={() => finish(true)}>Save as draft</Action>
          )}
          <Action primary onClick={() => finish(false)}>
            <Check size={16} /> Save invoice
          </Action>
        </div>
      </div>
    );
  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        const err = validate();
        setError(err);
        if (!err) setPreview(true);
      }}
    >
      <Label label="Client">
        <select
          required
          className={field}
          value={record.client}
          onChange={(e) => patch("client", e.target.value)}
        >
          <option value="">Select a client</option>
          {clients.map((c) => (
            <option value={c.id} key={c.id}>
              {c.name}
            </option>
          ))}
          <option value="new">+ Create a client</option>
        </select>
      </Label>
      {record.client === "new" && (
        <div className={`${box} grid gap-3`}>
          <Label label="Client name">
            <input
              className={field}
              required
              value={newClient.name}
              onChange={(e) =>
                setNewClient({ ...newClient, name: e.target.value })
              }
            />
          </Label>
          <Label label="Company (optional)">
            <input
              className={field}
              value={newClient.company}
              onChange={(e) =>
                setNewClient({ ...newClient, company: e.target.value })
              }
            />
          </Label>
          <Label label="Client email">
            <input
              className={field}
              type="email"
              required
              value={newClient.email}
              onChange={(e) =>
                setNewClient({ ...newClient, email: e.target.value })
              }
            />
          </Label>
        </div>
      )}
      <Label label="Invoice number">
        <input
          className={field}
          required
          value={record.number}
          onChange={(e) => patch("number", e.target.value)}
        />
      </Label>
      <div className="grid gap-3 sm:grid-cols-2">
        <Label label="Issue date">
          <input
            className={field}
            type="date"
            required
            value={record.issue}
            onChange={(e) => {
              const issue = e.target.value;
              setRecord((r) => ({
                ...r,
                issue,
                due: !invoice && issue ? day(prefs.terms, parse(issue)) : r.due,
              }));
            }}
          />
        </Label>
        <Label label="Due date">
          <input
            className={field}
            type="date"
            required
            min={record.issue}
            value={record.due}
            onChange={(e) => patch("due", e.target.value)}
          />
        </Label>
      </div>
      <fieldset className="grid gap-2">
        <legend className="mb-2 font-bold">Line items</legend>
        {record.items.map((item, ix) => {
          const change = (v: Partial<typeof item>) =>
            patch(
              "items",
              record.items.map((a, j) => (j === ix ? { ...a, ...v } : a)),
            );
          return (
            <div
              key={ix}
              className={`${box} grid grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)_auto] items-end gap-2`}
            >
              <div className="col-span-3">
                <Label label={`Item ${ix + 1} description`}>
                  <input
                    className={field}
                    required
                    value={item.description}
                    onChange={(e) => change({ description: e.target.value })}
                  />
                </Label>
              </div>
              <Label label="Quantity">
                <input
                  className={field}
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={Number.isFinite(item.quantity) ? item.quantity : ""}
                  onChange={(e) => change({ quantity: e.target.valueAsNumber })}
                />
              </Label>
              <Label label="Unit price">
                <input
                  className={field}
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={Number.isFinite(item.price) ? item.price : ""}
                  onChange={(e) => change({ price: e.target.valueAsNumber })}
                />
              </Label>
              <Action
                disabled={record.items.length === 1}
                aria-label={`Remove item ${ix + 1}`}
                onClick={() =>
                  patch(
                    "items",
                    record.items.filter((_, j) => j !== ix),
                  )
                }
              >
                <Trash2 size={16} />
              </Action>
            </div>
          );
        })}
        <Action
          className="justify-self-start"
          onClick={() =>
            patch("items", [
              ...record.items,
              { description: "", quantity: 1, price: 0 },
            ])
          }
        >
          <Plus size={16} /> Add line item
        </Action>
      </fieldset>
      <Label label="Notes (optional)">
        <textarea
          className={field}
          rows={3}
          value={record.notes}
          onChange={(e) => patch("notes", e.target.value)}
        />
      </Label>
      <div className="flex justify-between border-t border-line pt-3 font-bold">
        <span>Subtotal / Total</span>
        <span>
          {format.money(Number.isFinite(total(record)) ? total(record) : 0)}
        </span>
      </div>
      <ErrorText text={error} />
      <Action primary type="submit">
        Preview invoice
      </Action>
    </form>
  );
}

export function InvoiceDetails({
  invoice: i,
  format,
  edit,
  remind,
  update,
  remove,
}: {
  invoice: Invoice;
  format: Format;
  edit: () => void;
  remind: () => void;
  update: (i: Invoice) => void;
  remove: () => void;
}) {
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(today);
  const [error, setError] = useState("");
  return (
    <div className="grid gap-4">
      <div className={box}>
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-xl font-extrabold">
              {format.client(i.client).name}
            </h3>
            <p className="mt-1 break-words text-muted">
              {format.client(i.client).email}
            </p>
          </div>
          <Badge value={status(i)} />
        </div>
        <p className="mt-3 text-muted">
          Issued {format.date(i.issue)} · Due {format.date(i.due)}
        </p>
        {active(i) && (
          <p className="mt-1 text-muted">
            Last contact: {format.date(i.contact)} · Next follow-up:{" "}
            {format.date(i.next || i.due)}
          </p>
        )}
      </div>
      <div className="grid gap-2">
        {i.items.map((x, n) => (
          <div
            key={n}
            className="flex justify-between gap-3 border-b border-line pb-2"
          >
            <span className="min-w-0 break-words">
              {x.description} × {x.quantity}
            </span>
            <strong>{format.money(x.quantity * x.price)}</strong>
          </div>
        ))}
      </div>
      <div className={`${box} grid gap-2`}>
        {[
          ["Total", total(i)],
          ["Amount paid", paid(i)],
          ["Outstanding balance", i.draft ? 0 : balance(i)],
        ].map(([label, number]) => (
          <div key={label} className="flex justify-between gap-2">
            <span>{label}</span>
            <strong>{format.money(Number(number))}</strong>
          </div>
        ))}
      </div>
      {i.notes && (
        <div>
          <h3 className="font-semibold">Notes</h3>
          <p className="mt-1 whitespace-pre-wrap text-muted">{i.notes}</p>
        </div>
      )}
      {!!i.payments.length && (
        <div>
          <h3 className="mb-2 font-semibold">Payments</h3>
          {i.payments.map((p, n) => (
            <div
              key={n}
              className="flex justify-between border-t border-line py-2"
            >
              <span>{format.date(p.date)}</span>
              <strong>{format.money(p.amount)}</strong>
            </div>
          ))}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <Action onClick={edit}>Edit invoice</Action>
        {i.draft && (
          <Action primary onClick={() => update({ ...i, draft: false })}>
            Finalize invoice
          </Action>
        )}
        {active(i) && (
          <>
            <Action
              primary
              onClick={() => {
                setPaymentOpen((x) => !x);
                setError("");
              }}
              aria-expanded={paymentOpen}
            >
              <CreditCard size={16} /> Record payment
            </Action>
            <Action onClick={remind}>
              <Send size={16} /> Prepare reminder
            </Action>
          </>
        )}
      </div>
      {paymentOpen && active(i) && (
        <form
          className={`${box} grid gap-3`}
          onSubmit={(e) => {
            e.preventDefault();
            const n = cents(Number(amount)) / 100;
            if (n <= 0 || n > balance(i)) {
              setError(
                "Enter an amount above zero and no greater than the balance.",
              );
              return;
            }
            update({ ...i, payments: [...i.payments, { amount: n, date }] });
            setPaymentOpen(false);
            setAmount("");
            setError("");
          }}
        >
          <Label label="Payment amount">
            <input
              className={field}
              type="number"
              min="0.01"
              max={balance(i)}
              step="0.01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </Label>
          <Label label="Payment date">
            <input
              className={field}
              type="date"
              max={today}
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </Label>
          <ErrorText text={error} />
          <div className="flex flex-wrap gap-2">
            <Action onClick={() => setAmount(String(balance(i)))}>
              Use full balance
            </Action>
            <Action primary type="submit">
              Save payment
            </Action>
          </div>
        </form>
      )}
      <div className="border-t border-line pt-3">
        {confirm ? (
          <div className="grid gap-2">
            <p role="alert">
              Delete {i.number} and its recorded payments? This can’t be undone.
            </p>
            <div className="flex flex-wrap gap-2">
              <Action onClick={() => setConfirm(false)}>Keep invoice</Action>
              <Action
                className="!border-rose-800 !bg-rose-800 !text-white hover:!bg-rose-900"
                onClick={remove}
              >
                Delete permanently
              </Action>
            </div>
          </div>
        ) : (
          <Action className="!text-red-700" onClick={() => setConfirm(true)}>
            <Trash2 size={16} /> Delete invoice
          </Action>
        )}
      </div>
    </div>
  );
}

export function Reminder({
  invoice,
  prefs,
  format,
  save,
}: {
  invoice: Invoice;
  prefs: Preferences;
  format: Format;
  save: (i: Invoice) => void;
}) {
  const c = format.client(invoice.client);
  const days = late(invoice.due);
  const detail = `${invoice.number} has an outstanding balance of ${format.money(balance(invoice))} and ${days ? "was due" : "is due"} on ${format.date(invoice.due)}.`;
  const messageFor = (tone: string) =>
    `Hi ${c.name} team,\n\n${tone === "Friendly" ? `Hope you're doing well! Just a quick check-in: ${detail} Could you let me know when I can expect payment?` : tone === "Firm" ? `${detail} Please confirm your expected payment date${days ? " as soon as possible" : " so I can update my records"}.` : `I’m following up on your invoice. ${detail} When you have a moment, could you share an update on the payment timeline?`}\n\n${tone === "Firm" ? "Regards," : "Thank you,"}\n${prefs.name}`;
  const [tone, setTone] = useState(prefs.tone);
  const [subject, setSubject] = useState(
    `${days ? "Payment follow-up" : "Invoice reminder"}: ${invoice.number}`,
  );
  const [message, setMessage] = useState(() => messageFor(prefs.tone));
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [logging, setLogging] = useState(false);
  const [contact, setContact] = useState(today);
  const [next, setNext] = useState(day(prefs.interval));
  const [waiting, setWaiting] = useState(true);
  function changeMessage(value: string) {
    setMessage(value);
    setCopied(false);
    setError("");
  }
  return (
    <div className="grid gap-4">
      <div className={box}>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-xl font-extrabold">{c.name}</h3>
            <p className="mt-1 text-muted">
              {invoice.number} · {format.money(balance(invoice))} outstanding
            </p>
          </div>
          <Badge value={status(invoice)} />
        </div>
        <p className="mt-2 text-muted">
          Due {format.date(invoice.due)}
          {days ? ` · ${days} day${days === 1 ? "" : "s"} overdue` : ""}
        </p>
      </div>
      <div className="rounded-lg bg-brand/15 p-3 text-accent" role="status">
        {copied
          ? "Copied to clipboard. No email was sent."
          : "Editable draft. Duelie does not send emails."}
      </div>
      <fieldset>
        <legend className="mb-2 font-semibold">Reminder tone</legend>
        <div className="flex flex-wrap gap-2">
          {tones.map((t) => (
            <Action
              primary={t === tone}
              aria-pressed={t === tone}
              key={t}
              onClick={() => {
                if (t !== tone) {
                  if (
                    message !== messageFor(tone) &&
                    !window.confirm(
                      "Replace your edited message with a new draft?",
                    )
                  )
                    return;
                  setTone(t);
                  changeMessage(messageFor(t));
                }
              }}
            >
              {t}
            </Action>
          ))}
        </div>
      </fieldset>
      <Label label="Email subject">
        <input
          className={field}
          value={subject}
          onChange={(e) => {
            setSubject(e.target.value);
            setCopied(false);
          }}
        />
      </Label>
      <Label label="Reminder message">
        <textarea
          className={field}
          rows={8}
          value={message}
          onChange={(e) => changeMessage(e.target.value)}
        />
      </Label>
      <ErrorText text={error} />
      <div className="flex flex-wrap gap-2">
        <Action
          disabled={!message.trim()}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(`${subject}\n\n${message}`);
              setCopied(true);
              setError("");
            } catch {
              setError(
                "Could not access the clipboard. Select and copy the draft manually.",
              );
            }
          }}
        >
          <Clipboard size={16} /> {copied ? "Copied" : "Copy message"}
        </Action>
        <Action
          primary
          onClick={() => setLogging((v) => !v)}
          aria-expanded={logging}
        >
          <Check size={16} /> Mark as contacted
        </Action>
      </div>
      {logging && (
        <form
          className={`${box} grid gap-3`}
          onSubmit={(e) => {
            e.preventDefault();
            save({ ...invoice, contact, next, awaiting: waiting });
          }}
        >
          <p className="text-muted">
            Log a reminder you sent outside Duelie or another payment-related
            conversation.
          </p>
          <Label label="Contact date">
            <input
              type="date"
              className={field}
              max={today}
              required
              value={contact}
              onChange={(e) => {
                setContact(e.target.value);
                if (e.target.value)
                  setNext(day(prefs.interval, parse(e.target.value)));
              }}
            />
          </Label>
          <Label label="Next follow-up date">
            <input
              type="date"
              className={field}
              min={contact}
              required
              value={next}
              onChange={(e) => setNext(e.target.value)}
            />
          </Label>
          <label className="flex min-h-11 items-center gap-2">
            <input
              type="checkbox"
              checked={waiting}
              onChange={(e) => setWaiting(e.target.checked)}
              className="accent-accent"
            />{" "}
            Waiting for a client response
          </label>
          <Action primary type="submit">
            Save contact and follow-up
          </Action>
        </form>
      )}
    </div>
  );
}

export function PreferencesForm({
  prefs,
  save,
}: {
  prefs: Preferences;
  save: (p: Preferences) => void;
}) {
  const [draft, setDraft] = useState(prefs);
  function change<K extends keyof Preferences>(key: K, value: Preferences[K]) {
    setDraft((v) => ({ ...v, [key]: value }));
  }
  return (
    <form
      className="grid max-w-4xl gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        save({ ...draft, name: draft.name.trim() });
      }}
    >
      <Panel>
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <h2 className="font-display text-xl font-extrabold sm:col-span-2">
            Account profile
          </h2>
          <Label label="Display name">
            <input
              className={field}
              required
              pattern=".*\S.*"
              value={draft.name}
              onChange={(e) => change("name", e.target.value)}
            />
          </Label>
          <Label label="Email address">
            <input
              className={field}
              type="email"
              required
              value={draft.email}
              onChange={(e) => change("email", e.target.value)}
            />
          </Label>
        </div>
      </Panel>
      <Panel>
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <h2 className="font-display text-xl font-extrabold sm:col-span-2">
            Currency & region
          </h2>
          <Label label="Display currency">
            <select
              className={field}
              value={draft.currency}
              onChange={(e) => change("currency", e.target.value)}
            >
              <option value="PHP">PHP — Philippine peso</option>
              <option value="USD">USD — US dollar</option>
              <option value="EUR">EUR — Euro</option>
              <option value="GBP">GBP — British pound</option>
            </select>
          </Label>
          <Label label="Regional format">
            <select
              className={field}
              value={draft.region}
              onChange={(e) => change("region", e.target.value)}
            >
              <option value="en-PH">Philippines</option>
              <option value="en-US">United States</option>
              <option value="en-GB">United Kingdom</option>
              <option value="en-IE">Ireland</option>
            </select>
          </Label>
          <p className="text-muted sm:col-span-2">
            Changing display currency does not convert existing amounts.
          </p>
        </div>
      </Panel>
      <Panel>
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <h2 className="font-display text-xl font-extrabold sm:col-span-2">
            Invoice & reminder defaults
          </h2>
          <Label label="Payment terms (days)">
            <input
              className={field}
              type="number"
              min="0"
              max="365"
              required
              value={Number.isFinite(draft.terms) ? draft.terms : ""}
              onChange={(e) => change("terms", e.target.valueAsNumber)}
            />
          </Label>
          <Label label="Follow-up interval (days)">
            <input
              className={field}
              type="number"
              min="1"
              max="365"
              required
              value={Number.isFinite(draft.interval) ? draft.interval : ""}
              onChange={(e) => change("interval", e.target.valueAsNumber)}
            />
          </Label>
          <Label label="Default reminder tone">
            <select
              className={field}
              value={draft.tone}
              onChange={(e) => change("tone", e.target.value)}
            >
              {tones.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </Label>
        </div>
      </Panel>
      <Panel>
        <div className="p-5">
          <h2 className="font-display text-xl font-extrabold">
            Subscription & billing
          </h2>
          <p className="mt-2 text-muted">
            This is a demo workspace. There’s no active subscription or payment
            method to manage.
          </p>
        </div>
      </Panel>
      <div className="flex flex-wrap items-center gap-3">
        <Action primary type="submit">
          Save settings
        </Action>
        <a
          href={`${import.meta.env.BASE_URL}duelie-source.zip`}
          download="duelie-source.zip"
          className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-3.5 py-2 font-semibold text-accent hover:bg-canvas"
        >
          Download source ZIP
        </a>
      </div>
    </form>
  );
}
