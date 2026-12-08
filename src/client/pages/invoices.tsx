import { useState } from "react";
import { Check, ScanLine } from "lucide-react";
import { api, money, qty, useApi } from "../lib";
import {
  Badge,
  Button,
  Card,
  CardTitle,
  Chip,
  Empty,
  Note,
  Table,
  TableSkeleton,
  Td,
  Th,
  Toolbar,
  Tr,
} from "../ui";

interface Invoice {
  id: string;
  supplier_name: string | null;
  invoice_number: string | null;
  invoice_date: string | null;
  total_cents: number;
  status: string;
  source: string;
}

function statusBadge(status: string) {
  if (status === "reconciled") return <Badge tone="success">Reconciled</Badge>;
  if (status === "paid") return <Badge tone="success">Paid</Badge>;
  return <Badge tone="warning">Pending</Badge>;
}

export function InvoicesPage() {
  const { data, loading } = useApi<Invoice[]>("/api/invoices");
  const rows = data ?? [];
  return (
    <>
      <Toolbar title="Invoices" count={loading ? undefined : rows.length} />
      {loading ? (
        <TableSkeleton columns={5} />
      ) : rows.length === 0 ? (
        <Empty title="No invoices yet">
          Send a photo to your agent on WhatsApp to log the first.
        </Empty>
      ) : (
        <>
          <Table>
            <thead>
              <tr>
                <Th>Supplier</Th>
                <Th>Number</Th>
                <Th>Date</Th>
                <Th num>Total</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <Tr key={r.id} to={`/invoices/${r.id}`}>
                  <Td>{r.supplier_name ?? "—"}</Td>
                  <Td muted>
                    <span className="inline-flex items-center gap-2">
                      {r.invoice_number ?? "—"}
                      {r.source === "agent-ocr" && (
                        <Chip>
                          <ScanLine className="size-3.5" />
                          Scanned
                        </Chip>
                      )}
                    </span>
                  </Td>
                  <Td muted className="tnum">{r.invoice_date ?? "—"}</Td>
                  <Td num>{money(r.total_cents)}</Td>
                  <Td>{statusBadge(r.status)}</Td>
                </Tr>
              ))}
            </tbody>
          </Table>
          <Note>Supplier invoices. Most arrive already scanned by your agent.</Note>
        </>
      )}
    </>
  );
}

interface Line {
  id: string;
  ingredient_name: string | null;
  description: string;
  qty: number;
  unit: string | null;
  unit_cost_cents: number;
  line_total_cents: number;
}
interface Detail {
  invoice: Invoice & { notes: string | null };
  lines: Line[];
}

export function InvoiceDetailPage({ id }: { id: string }) {
  const { data, loading, reload } = useApi<Detail>(`/api/invoices/${id}`);
  const [busy, setBusy] = useState(false);

  async function reconcile() {
    setBusy(true);
    try {
      await api(`/api/invoices/${id}/reconcile`, { method: "POST" });
      reload();
    } finally {
      setBusy(false);
    }
  }

  const pending = data?.invoice.status === "pending";

  return (
    <>
      <Toolbar
        back={{ label: "Invoices", to: "/invoices" }}
        title={data?.invoice.invoice_number ?? "Invoice"}
        action={
          pending && (
            <Button variant="primary" onClick={reconcile} disabled={busy}>
              <Check />
              {busy ? "Reconciling…" : "Reconcile"}
            </Button>
          )
        }
      />
      <div className="mx-auto max-w-3xl space-y-4 p-6">
        {loading || !data ? (
          <div aria-busy="true" aria-label="Loading" className="space-y-4">
            <div className="h-24 animate-pulse rounded-md bg-sunken" />
            <div className="h-64 animate-pulse rounded-md bg-sunken" />
          </div>
        ) : (
          <>
            <Card>
              <div className="flex items-center justify-between gap-4 px-5 py-4">
                <div className="min-w-0">
                  <div className="truncate text-[1.0625rem] leading-snug font-semibold text-foreground">
                    {data.invoice.supplier_name ?? "Unknown supplier"}
                  </div>
                  <div className="tnum text-[0.8125rem] text-muted">
                    {data.invoice.invoice_date ?? "—"}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="tnum text-xl font-semibold">
                    {money(data.invoice.total_cents)}
                  </span>
                  {statusBadge(data.invoice.status)}
                </div>
              </div>
            </Card>
            <Card>
              <CardTitle count={data.lines.length}>Line items</CardTitle>
              <table className="w-full border-collapse text-[0.8125rem]">
                <thead>
                  <tr>
                    <th className="h-8 border-b border-rule pl-5 text-left font-medium text-muted">Item</th>
                    <th className="h-8 border-b border-rule px-3 text-right font-medium text-muted">Qty</th>
                    <th className="h-8 border-b border-rule px-3 text-right font-medium text-muted">Unit cost</th>
                    <th className="h-8 border-b border-rule pr-5 text-right font-medium text-muted">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {data.lines.map((l) => (
                    <tr key={l.id} className="border-b border-rule last:border-0">
                      <td className="py-1.5 pl-5">
                        <div className="flex items-center gap-2 text-foreground">
                          {l.ingredient_name ?? l.description}
                          {!l.ingredient_name && <Chip>Unmatched</Chip>}
                        </div>
                        {l.ingredient_name && (
                          <div className="text-[0.8125rem] text-muted">{l.description}</div>
                        )}
                      </td>
                      <td className="tnum px-3 text-right text-muted">{qty(l.qty, l.unit)}</td>
                      <td className="tnum px-3 text-right">{money(l.unit_cost_cents)}</td>
                      <td className="tnum pr-5 text-right">{money(l.line_total_cents)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {pending && (
                <p className="border-t border-rule px-5 py-3 text-[0.8125rem] text-muted">
                  Reconciling pushes each matched line's unit cost onto the ingredient and
                  records it in price history.
                </p>
              )}
            </Card>
          </>
        )}
      </div>
    </>
  );
}
