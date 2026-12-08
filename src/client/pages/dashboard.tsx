import type { ReactNode } from "react";
import {
  AlertTriangle,
  Boxes,
  Percent,
  ReceiptText,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { navigate } from "../router";
import { money, pct, qty, useApi } from "../lib";
import { Badge, Card, CardTitle, StatTile, Toolbar } from "../ui";
import { statusBadge } from "./documents";

interface RecipeCost {
  recipe_id: string;
  name: string;
  cost_per_unit_cents: number;
  menu_price_cents: number | null;
  food_cost_pct: number | null;
  target_food_cost_pct: number | null;
}
interface Doc {
  id: string;
  name: string;
  kind: string;
  expiry_date: string | null;
  status: string;
}
interface Reorder {
  id: string;
  name: string;
  unit: string;
  on_hand: number | null;
  par_level: number | null;
  suggested_order_qty: number;
  supplier_name: string | null;
}
interface Drift {
  ingredient_id: string;
  name: string;
  unit: string;
  previous_cents: number;
  current_cents: number;
  pct_change: number;
}
interface State {
  food_cost_pct: number | null;
  dishes_over_target: RecipeCost[];
  stock_value_cents: number;
  open_invoices_count: number;
  open_invoices_total_cents: number;
  expiring_documents: Doc[];
  reorder: Reorder[];
  cost_drift: Drift[];
}

export function DashboardPage() {
  const { data, loading } = useApi<State>("/api/state");
  return (
    <>
      <Toolbar title="Dashboard" />
      <div className="mx-auto max-w-[80rem] space-y-6 p-6">
        {loading || !data ? (
          <DashboardSkeleton />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <StatTile
                icon={Percent}
                label="Avg food cost"
                value={pct(data.food_cost_pct)}
                meta={`${data.dishes_over_target.length} over target`}
              />
              <StatTile
                icon={Boxes}
                label="Stock value"
                value={money(data.stock_value_cents)}
                meta="at latest count"
              />
              <StatTile
                icon={ReceiptText}
                label="Open invoices"
                value={data.open_invoices_count}
                meta={money(data.open_invoices_total_cents)}
              />
              <StatTile
                icon={ShieldCheck}
                label="Expiring docs"
                value={data.expiring_documents.length}
                meta="licenses & HACCP"
              />
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardTitle to="/recipes" count={data.dishes_over_target.length}>
                  Dishes over target
                </CardTitle>
                {data.dishes_over_target.length === 0 ? (
                  <CardEmpty>Every dish is on target.</CardEmpty>
                ) : (
                  <Rows>
                    {data.dishes_over_target.map((d) => (
                      <Row key={d.recipe_id} to={`/recipes/${d.recipe_id}`} title={d.name}>
                        <span className="tnum text-[0.8125rem] text-muted">
                          {money(d.cost_per_unit_cents)} / {money(d.menu_price_cents)}
                        </span>
                        <Badge tone="danger">{pct(d.food_cost_pct)}</Badge>
                      </Row>
                    ))}
                  </Rows>
                )}
              </Card>

              <Card>
                <CardTitle to="/ingredients" count={data.cost_drift.length}>
                  Cost drift
                </CardTitle>
                {data.cost_drift.length === 0 ? (
                  <CardEmpty>No price changes recorded yet.</CardEmpty>
                ) : (
                  <Rows>
                    {data.cost_drift.map((d) => {
                      const up = d.pct_change >= 0;
                      return (
                        <Row key={d.ingredient_id} title={d.name}>
                          <span className="tnum text-[0.8125rem] text-muted">
                            {money(d.previous_cents)} → {money(d.current_cents)}/{d.unit}
                          </span>
                          <Badge tone={up ? "danger" : "success"}>
                            {up ? (
                              <TrendingUp className="size-3.5" />
                            ) : (
                              <TrendingDown className="size-3.5" />
                            )}
                            <span className="tnum">
                              {up ? "+" : ""}
                              {d.pct_change}%
                            </span>
                          </Badge>
                        </Row>
                      );
                    })}
                  </Rows>
                )}
              </Card>

              <Card>
                <CardTitle to="/inventory" count={data.reorder.length}>
                  Reorder now
                </CardTitle>
                {data.reorder.length === 0 ? (
                  <CardEmpty>Everything is above par.</CardEmpty>
                ) : (
                  <Rows>
                    {data.reorder.map((r) => (
                      <Row key={r.id} title={r.name} subtitle={r.supplier_name}>
                        <span className="tnum text-[0.8125rem] text-muted">
                          {qty(r.on_hand, r.unit)} / par {qty(r.par_level)}
                        </span>
                        <Badge tone="warning">
                          <AlertTriangle className="size-3.5" />
                          <span className="tnum">+{qty(r.suggested_order_qty, r.unit)}</span>
                        </Badge>
                      </Row>
                    ))}
                  </Rows>
                )}
              </Card>

              <Card>
                <CardTitle to="/documents" count={data.expiring_documents.length}>
                  Expiring soon
                </CardTitle>
                {data.expiring_documents.length === 0 ? (
                  <CardEmpty>No documents need attention.</CardEmpty>
                ) : (
                  <Rows>
                    {data.expiring_documents.map((d) => (
                      <Row key={d.id} to="/documents" title={d.name}>
                        <span className="tnum text-[0.8125rem] text-muted">
                          {d.expiry_date ?? "—"}
                        </span>
                        {statusBadge(d.status)}
                      </Row>
                    ))}
                  </Rows>
                )}
              </Card>
            </div>
          </>
        )}
      </div>
    </>
  );
}

/** A card's rows, separated by hairlines inset from the card's edges. */
function Rows({ children }: { children: ReactNode }) {
  return <ul className="px-5 pb-2 [&>li+li]:border-t [&>li+li]:border-rule">{children}</ul>;
}

/** A row: its title (and a muted subtitle) left, values and a pill right. */
function Row({
  title,
  subtitle,
  to,
  children,
}: {
  title: string;
  subtitle?: string | null;
  to?: string;
  children: ReactNode;
}) {
  const body = (
    <>
      <span className="min-w-0 truncate text-sm text-foreground">
        {title}
        {subtitle && <span className="text-muted"> · {subtitle}</span>}
      </span>
      <span className="flex shrink-0 items-center gap-2">{children}</span>
    </>
  );
  const row = "flex h-12 items-center justify-between gap-3";
  return (
    <li>
      {to ? (
        <a
          href={to}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
            e.preventDefault();
            navigate(to);
          }}
          className={`${row} -mx-2 rounded-sm px-2 hover:bg-sunken focus-visible:outline-2 focus-visible:outline-ring`}
        >
          {body}
        </a>
      ) : (
        <div className={row}>{body}</div>
      )}
    </li>
  );
}

function CardEmpty({ children }: { children: ReactNode }) {
  return <p className="px-5 pt-1 pb-5 text-sm text-muted">{children}</p>;
}

function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading" className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-[5.25rem] animate-pulse rounded-md bg-sunken" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-48 animate-pulse rounded-md bg-sunken" />
        ))}
      </div>
    </div>
  );
}
