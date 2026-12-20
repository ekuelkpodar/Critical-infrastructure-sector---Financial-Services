"use client";
import Link from "next/link";
import { Badge, Card, CardTitle, cx } from "@atlas/ui";
import { useUrlState } from "@/lib/urlstate";

/* An educational, generic walk-through of how each payment rail moves money. Stages are simplified and
   carry no volumes, fees or timings for any real institution; quantitative series are charted separately. */
type Stage = { actor: string; what: string };
type Rail = { key: string; name: string; settlement: string; speed: string; instrument: string; stages: Stage[] };
const RAILS: Rail[] = [
  { key: "card", name: "Card purchase", settlement: "Deferred net settlement between issuers and acquirers", speed: "Authorised in seconds; settled later in batches", instrument: "payment-card", stages: [
    { actor: "Cardholder", what: "Presents a card or digital wallet at checkout." },
    { actor: "Merchant and acquirer", what: "The merchant’s acquiring bank or processor sends an authorisation request into the card network." },
    { actor: "Card network", what: "Routes the request to the cardholder’s issuing bank and applies network rules and fraud screening." },
    { actor: "Issuer", what: "Checks the account and fraud signals, then approves or declines; the approval travels back to the merchant." },
    { actor: "Clearing", what: "Later, the acquirer submits the day’s approved transactions; the network calculates what each issuer owes each acquirer." },
    { actor: "Settlement", what: "Net amounts move between banks through settlement accounts; the merchant is credited, the cardholder billed." },
  ] },
  { key: "ach", name: "ACH transfer", settlement: "Batch processing with net settlement at the central bank", speed: "Same day or next business day", instrument: "ach-payment", stages: [
    { actor: "Originator", what: "An employer, biller or person authorises a credit (such as payroll) or debit (such as a bill payment)." },
    { actor: "Originating bank (ODFI)", what: "Collects entries into batches and sends files to an ACH operator at scheduled windows." },
    { actor: "ACH operator", what: "The Federal Reserve’s FedACH or a private operator sorts entries and delivers them to receiving banks." },
    { actor: "Receiving bank (RDFI)", what: "Posts credits and debits to customer accounts and handles returns such as insufficient funds." },
    { actor: "Settlement", what: "Banks’ net positions settle on the books of the Federal Reserve Banks." },
  ] },
  { key: "wire", name: "Wire transfer", settlement: "Real-time gross settlement in central bank money", speed: "Final within minutes during operating hours", instrument: "wire-transfer", stages: [
    { actor: "Sender", what: "Instructs their bank to send a specific amount to a named beneficiary account." },
    { actor: "Sending bank", what: "Verifies the instruction, screens for sanctions and fraud, and submits a payment order." },
    { actor: "Fedwire Funds Service", what: "Debits the sending bank’s Federal Reserve account and credits the receiving bank’s, one payment at a time." },
    { actor: "Receiving bank", what: "Receives a final, irrevocable payment and credits the beneficiary." },
  ] },
  { key: "instant", name: "Instant payment", settlement: "Real-time settlement, available around the clock", speed: "Seconds, 24 hours a day, every day", instrument: "instant-payment", stages: [
    { actor: "Payer", what: "Initiates a payment in a banking app, often to a phone number, email or account alias." },
    { actor: "Payer’s bank", what: "Authenticates the payer, screens the payment and sends it to an instant payment service." },
    { actor: "Instant payment service", what: "The Federal Reserve’s FedNow Service or The Clearing House’s RTP network settles the payment immediately." },
    { actor: "Payee’s bank", what: "Credits the payee within seconds and confirms back; funds are available at once." },
  ] },
  { key: "check", name: "Check", settlement: "Image exchange with net or gross settlement", speed: "Typically one to two business days", instrument: "check", stages: [
    { actor: "Payee", what: "Deposits the check, increasingly by mobile capture." },
    { actor: "Bank of first deposit", what: "Captures an image and sends it for collection." },
    { actor: "Collection", what: "Images are exchanged directly, through a clearing house, or through the Federal Reserve’s check service." },
    { actor: "Paying bank", what: "Debits the writer’s account or returns the item if it cannot be paid." },
    { actor: "Settlement", what: "Banks settle the amounts, typically through Federal Reserve accounts." },
  ] },
];

export function PaymentJourney() {
  const [s, set] = useUrlState({ rail: "card", step: "0" });
  const rail = RAILS.find((r) => r.key === s.rail) ?? RAILS[0];
  const step = Math.min(Number(s.step) || 0, rail.stages.length - 1);
  return (
    <Card>
      <CardTitle sub="Choose a payment type, then step through how the money moves. A simplified, generic model — real arrangements vary by network and institution.">Journey of a payment</CardTitle>
      <div role="tablist" aria-label="Payment type" className="mb-4 flex flex-wrap gap-1.5">
        {RAILS.map((r) => (
          <button key={r.key} role="tab" type="button" aria-selected={r.key === rail.key} onClick={() => set({ rail: r.key, step: "0" })}
            className={cx("rounded-full border px-3 py-1 text-sm font-medium", r.key === rail.key ? "border-transparent bg-accent text-accent-fg" : "border-line text-muted hover:text-fg")}>{r.name}</button>
        ))}
      </div>
      <ol className="grid gap-2 sm:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]" aria-label={`${rail.name} stages`}>
        {rail.stages.map((st, i) => (
          <li key={st.actor}>
            <button type="button" aria-current={i === step ? "step" : undefined} onClick={() => set({ step: String(i) })}
              className={cx("flex h-full w-full flex-col items-start rounded-md border p-2.5 text-left text-sm transition-colors", i === step ? "border-accent bg-accent-soft" : i < step ? "border-line bg-surface-2" : "border-line hover:border-accent")}>
              <span className="text-xs text-muted">Step {i + 1}</span>
              <span className="font-semibold">{st.actor}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="mt-4 rounded-md border border-line p-4" aria-live="polite">
        <p className="text-xs text-muted">Step {step + 1} of {rail.stages.length} · {rail.stages[step].actor}</p>
        <p className="mt-1">{rail.stages[step].what}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className="rounded border border-line px-2.5 py-1 text-sm disabled:opacity-40" disabled={step === 0} onClick={() => set({ step: String(step - 1) })}>Previous</button>
          <button type="button" className="rounded border border-line px-2.5 py-1 text-sm disabled:opacity-40" disabled={step === rail.stages.length - 1} onClick={() => set({ step: String(step + 1) })}>Next</button>
        </div>
      </div>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
        <div><dt className="text-xs text-muted">Settlement model</dt><dd>{rail.settlement}</dd></div>
        <div><dt className="text-xs text-muted">Typical speed</dt><dd>{rail.speed}</dd></div>
        <div><dt className="text-xs text-muted">Learn more</dt><dd><Link className="link" href={`/instruments/${rail.instrument}`}>Instrument profile</Link> · <Badge>Generic model</Badge></dd></div>
      </dl>
    </Card>
  );
}
