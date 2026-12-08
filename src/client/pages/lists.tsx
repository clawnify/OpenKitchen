import { money, qty, useApi } from "../lib";
import { Badge, Empty, Note, Table, TableSkeleton, Td, Th, Toolbar, Tr } from "../ui";

// ─── Suppliers ───────────────────────────────────────────────────────────────
interface Supplier {
  id: string;
  name: string;
  contact_name: string | null;
  email: string | null;
  phone: string | null;
}
export function SuppliersPage() {
  const { data, loading } = useApi<Supplier[]>("/api/suppliers");
  const rows = data ?? [];
  return (
    <>
      <Toolbar title="Suppliers" count={loading ? undefined : rows.length} />
      {loading ? (
        <TableSkeleton columns={4} />
      ) : rows.length === 0 ? (
        <Empty title="No suppliers yet">
          Ask your agent to add the suppliers you buy from.
        </Empty>
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Name</Th>
              <Th>Contact</Th>
              <Th>Email</Th>
              <Th>Phone</Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <Tr key={s.id}>
                <Td>{s.name}</Td>
                <Td muted>{s.contact_name ?? "—"}</Td>
                <Td muted>{s.email ?? "—"}</Td>
                <Td muted className="tnum">{s.phone ?? "—"}</Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      )}
    </>
  );
}

// ─── Inventory ───────────────────────────────────────────────────────────────
interface Inv {
  id: string;
  name: string;
  unit: string;
  on_hand: number | null;
  par_level: number | null;
  below_par: boolean;
  counted_at: string | null;
  cost_cents: number;
}
export function InventoryPage() {
  const { data, loading } = useApi<Inv[]>("/api/inventory");
  const rows = data ?? [];
  return (
    <>
      <Toolbar title="Inventory" count={loading ? undefined : rows.length} />
      {loading ? (
        <TableSkeleton columns={5} />
      ) : rows.length === 0 ? (
        <Empty title="Nothing to count yet">
          Each ingredient shows up here for counting once it is added.
        </Empty>
      ) : (
        <>
          <Table>
            <thead>
              <tr>
                <Th>Ingredient</Th>
                <Th num>On hand</Th>
                <Th num>Par</Th>
                <Th num>Value</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <Tr key={r.id}>
                  <Td>{r.name}</Td>
                  <Td num>{qty(r.on_hand, r.unit)}</Td>
                  <Td num muted>{qty(r.par_level)}</Td>
                  <Td num muted>{money((r.on_hand ?? 0) * r.cost_cents)}</Td>
                  <Td>
                    {r.below_par ? (
                      <Badge tone="warning">Below par</Badge>
                    ) : (
                      <Badge tone="success">OK</Badge>
                    )}
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
          <Note>Latest counts against par.</Note>
        </>
      )}
    </>
  );
}

// ─── Production ──────────────────────────────────────────────────────────────
interface Run {
  id: string;
  recipe_name: string;
  qty: number;
  yield_unit: string;
  run_date: string;
  source: string;
}
const SOURCE: Record<string, string> = { manual: "Manual", agent: "Agent", pos: "POS" };

export function ProductionPage() {
  const { data, loading } = useApi<Run[]>("/api/production-runs");
  const rows = data ?? [];
  return (
    <>
      <Toolbar title="Production" count={loading ? undefined : rows.length} />
      {loading ? (
        <TableSkeleton columns={4} />
      ) : rows.length === 0 ? (
        <Empty title="No production logged yet">
          Production runs drive theoretical usage. Your agent logs them, or turns point-of-sale
          sales into runs.
        </Empty>
      ) : (
        <>
          <Table>
            <thead>
              <tr>
                <Th>Recipe</Th>
                <Th num>Qty</Th>
                <Th>Date</Th>
                <Th>Source</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <Tr key={r.id}>
                  <Td>{r.recipe_name}</Td>
                  <Td num>{qty(r.qty, r.yield_unit)}</Td>
                  <Td muted className="tnum">{r.run_date}</Td>
                  <Td muted>{SOURCE[r.source] ?? r.source}</Td>
                </Tr>
              ))}
            </tbody>
          </Table>
          <Note>What was made. It drives theoretical usage.</Note>
        </>
      )}
    </>
  );
}
