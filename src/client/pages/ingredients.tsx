import { money, qty, useApi } from "../lib";
import { Chip, Empty, Note, Table, TableSkeleton, Td, Th, Toolbar, Tr } from "../ui";

interface Ingredient {
  id: string;
  name: string;
  category: string | null;
  unit: string;
  cost_cents: number;
  par_level: number | null;
  allergens: string | null;
}

export function IngredientsPage() {
  const { data, loading } = useApi<Ingredient[]>("/api/ingredients");
  const rows = data ?? [];
  return (
    <>
      <Toolbar title="Ingredients" count={loading ? undefined : rows.length} />
      {loading ? (
        <TableSkeleton columns={5} />
      ) : rows.length === 0 ? (
        <Empty title="No ingredients yet">Your agent adds these as invoices come in.</Empty>
      ) : (
        <>
          <Table>
            <thead>
              <tr>
                <Th>Name</Th>
                <Th>Category</Th>
                <Th num>Cost / unit</Th>
                <Th num>Par</Th>
                <Th>Allergens</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <Tr key={r.id}>
                  <Td>{r.name}</Td>
                  <Td>{r.category && <Chip>{r.category}</Chip>}</Td>
                  <Td num>
                    {money(r.cost_cents)}
                    <span className="text-muted"> /{r.unit}</span>
                  </Td>
                  <Td num muted>{qty(r.par_level, r.unit)}</Td>
                  <Td>
                    <span className="flex gap-1">
                      {(r.allergens ?? "")
                        .split(",")
                        .map((a) => a.trim())
                        .filter(Boolean)
                        .map((a) => (
                          <Chip key={a}>{a}</Chip>
                        ))}
                    </span>
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
          <Note>Cost per unit updates when invoices are reconciled.</Note>
        </>
      )}
    </>
  );
}
