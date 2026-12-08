import { money, pct, qty, useApi } from "../lib";
import { Badge, Card, CardTitle, Chip, Empty, Note, Table, TableSkeleton, Td, Th, Toolbar, Tr } from "../ui";

interface RecipeCost {
  recipe_id: string;
  name: string;
  kind: string;
  category: string | null;
  yield_qty: number;
  yield_unit: string;
  menu_price_cents: number | null;
  total_cost_cents: number;
  cost_per_unit_cents: number;
  food_cost_pct: number | null;
  margin_cents: number | null;
  over_target: boolean;
}

function foodCostBadge(r: RecipeCost) {
  if (r.food_cost_pct == null) return <Chip>No price</Chip>;
  return (
    <Badge tone={r.over_target ? "danger" : "success"}>
      <span className="tnum">{pct(r.food_cost_pct)}</span>
    </Badge>
  );
}

export function RecipesPage() {
  const { data, loading } = useApi<RecipeCost[]>("/api/recipes");
  const recipes = data ?? [];
  return (
    <>
      <Toolbar title="Recipes" count={loading ? undefined : recipes.length} />
      {loading ? (
        <TableSkeleton columns={6} />
      ) : recipes.length === 0 ? (
        <Empty title="No recipes yet">Ask your agent to add your menu, or create one.</Empty>
      ) : (
        <>
          <Table>
            <thead>
              <tr>
                <Th>Name</Th>
                <Th>Yield</Th>
                <Th num>Cost / unit</Th>
                <Th num>Price</Th>
                <Th num>Margin</Th>
                <Th num>Food cost</Th>
              </tr>
            </thead>
            <tbody>
              {recipes.map((r) => (
                <Tr key={r.recipe_id} to={`/recipes/${r.recipe_id}`}>
                  <Td>
                    <span className="inline-flex items-center gap-2">
                      {r.name}
                      {r.kind === "prep" && <Chip>Prep</Chip>}
                    </span>
                  </Td>
                  <Td muted>{qty(r.yield_qty, r.yield_unit)}</Td>
                  <Td num>{money(r.cost_per_unit_cents)}</Td>
                  <Td num>{money(r.menu_price_cents)}</Td>
                  <Td num muted>{money(r.margin_cents)}</Td>
                  <Td num>{foodCostBadge(r)}</Td>
                </Tr>
              ))}
            </tbody>
          </Table>
          <Note>Dishes and preps, with rolled-up food cost.</Note>
        </>
      )}
    </>
  );
}

interface Item {
  id: string;
  item_type: string;
  qty: number;
  unit: string | null;
  ingredient_name: string | null;
  ingredient_cost_cents: number | null;
  ingredient_unit: string | null;
  sub_recipe_name: string | null;
}
interface Detail {
  recipe: {
    id: string;
    name: string;
    kind: string;
    category: string | null;
    yield_qty: number;
    yield_unit: string;
    menu_price_cents: number | null;
    target_food_cost_pct: number | null;
    notes: string | null;
  };
  items: Item[];
  cost: RecipeCost;
}

export function RecipeDetailPage({ id }: { id: string }) {
  const { data, loading } = useApi<Detail>(`/api/recipes/${id}`);
  return (
    <>
      <Toolbar back={{ label: "Recipes", to: "/recipes" }} title={data?.recipe.name ?? "Recipe"} />
      <div className="mx-auto max-w-3xl space-y-4 p-6">
        {loading || !data ? (
          <div aria-busy="true" aria-label="Loading" className="space-y-4">
            <div className="h-36 animate-pulse rounded-md bg-sunken" />
            <div className="h-64 animate-pulse rounded-md bg-sunken" />
          </div>
        ) : (
          <>
            <Card>
              <CardTitle>Yield and cost</CardTitle>
              <div className="px-5 pb-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Chip>{data.recipe.kind === "prep" ? "Prep" : "Dish"}</Chip>
                  {data.recipe.category && <Chip>{data.recipe.category}</Chip>}
                  <span className="text-sm text-muted">
                    Yields {qty(data.recipe.yield_qty, data.recipe.yield_unit)}
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <MiniStat label="Cost / unit" value={money(data.cost.cost_per_unit_cents)} />
                  <MiniStat label="Menu price" value={money(data.cost.menu_price_cents)} />
                  <MiniStat label="Margin" value={money(data.cost.margin_cents)} />
                  <div>
                    <div className="text-[0.8125rem] text-muted">Food cost</div>
                    <div className="mt-1">
                      {data.cost.food_cost_pct == null ? (
                        <Chip>No price</Chip>
                      ) : (
                        <Badge tone={data.cost.over_target ? "danger" : "success"}>
                          <span className="tnum">
                            {pct(data.cost.food_cost_pct)}
                            {data.recipe.target_food_cost_pct != null &&
                              ` · target ${pct(data.recipe.target_food_cost_pct)}`}
                          </span>
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </Card>
            <Card>
              <CardTitle count={data.items.length}>Bill of materials</CardTitle>
              <table className="w-full border-collapse text-[0.8125rem]">
                <thead>
                  <tr>
                    <th className="h-8 border-b border-rule pl-5 text-left font-medium text-muted">Item</th>
                    <th className="h-8 border-b border-rule px-3 text-right font-medium text-muted">Qty</th>
                    <th className="h-8 border-b border-rule pr-5 text-right font-medium text-muted">Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((it) => {
                    const name = it.ingredient_name ?? it.sub_recipe_name ?? "—";
                    const lineCost =
                      it.item_type === "ingredient" && it.ingredient_cost_cents != null
                        ? it.ingredient_cost_cents * it.qty
                        : null;
                    return (
                      <tr key={it.id} className="border-b border-rule">
                        <td className="h-8 pl-5">
                          <span className="inline-flex items-center gap-2 text-foreground">
                            {name}
                            {it.item_type === "recipe" && <Chip>Prep</Chip>}
                          </span>
                        </td>
                        <td className="tnum h-8 px-3 text-right text-muted">{qty(it.qty, it.unit)}</td>
                        <td className="tnum h-8 pr-5 text-right">
                          {lineCost == null ? "—" : money(Math.round(lineCost))}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr>
                    <td className="h-10 pl-5 text-[0.8125rem] font-medium text-muted">Total batch cost</td>
                    <td />
                    <td className="tnum h-10 pr-5 text-right font-semibold">
                      {money(data.cost.total_cost_cents)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </Card>
          </>
        )}
      </div>
    </>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[0.8125rem] text-muted">{label}</div>
      <div className="tnum mt-1 text-sm font-semibold text-foreground">{value}</div>
    </div>
  );
}
