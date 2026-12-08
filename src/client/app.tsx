import { useEffect, type ComponentType } from "react";
import { AppNav, reportLocation, type AppNavGroup } from "@clawnify/app/client";
import { navigate, usePath } from "./router";
import { DashboardPage } from "./pages/dashboard";
import { RecipesPage, RecipeDetailPage } from "./pages/recipes";
import { IngredientsPage } from "./pages/ingredients";
import { InvoicesPage, InvoiceDetailPage } from "./pages/invoices";
import { DocumentsPage } from "./pages/documents";
import { SuppliersPage, InventoryPage, ProductionPage } from "./pages/lists";

// One <AppNav>: standalone it is this app's sidebar, inside Clawnify the
// dashboard lists the same groups in its own sidebar. The dashboard is the
// home screen, opened by the app's name; the first group stays unlabelled.
const NAV: AppNavGroup[] = [
  { items: [{ id: "/", label: "Dashboard", href: "/", icon: "home", home: true }] },
  {
    label: "Menu",
    items: [
      { id: "/recipes", label: "Recipes", href: "/recipes", icon: "book-open" },
      { id: "/ingredients", label: "Ingredients", href: "/ingredients", icon: "tag" },
      { id: "/suppliers", label: "Suppliers", href: "/suppliers", icon: "truck" },
    ],
  },
  {
    label: "Operations",
    items: [
      { id: "/inventory", label: "Inventory", href: "/inventory", icon: "package" },
      { id: "/production", label: "Production", href: "/production", icon: "layers" },
      { id: "/invoices", label: "Invoices", href: "/invoices", icon: "file-text" },
    ],
  },
  {
    label: "Compliance",
    items: [{ id: "/documents", label: "Documents", href: "/documents", icon: "check-square" }],
  },
];

export function App() {
  const path = usePath();
  useEffect(() => { reportLocation(window.location.pathname + window.location.search); }, [path]);
  return (
    <div className="flex h-dvh min-h-0 flex-col overflow-hidden bg-background text-foreground md:flex-row">
      <AppNav title="Kitchen" icon="layers" active={"/" + (path.split("/")[1] || "")}
        groups={NAV} onNavigate={(item) => navigate(item.href ?? "/")} />
      {/* min-h-0: in a column (the phone strip, the dashboard) main would
          otherwise grow to its content and never scroll. */}
      <main className="min-h-0 min-w-0 flex-1 overflow-y-auto">
        <Route path={path} />
      </main>
    </div>
  );
}

function Route({ path }: { path: string }) {
  const recipe = path.match(/^\/recipes\/(.+)$/);
  if (recipe) return <RecipeDetailPage id={recipe[1]} />;
  const invoice = path.match(/^\/invoices\/(.+)$/);
  if (invoice) return <InvoiceDetailPage id={invoice[1]} />;
  const routes: Record<string, ComponentType> = {
    "/": DashboardPage,
    "/recipes": RecipesPage,
    "/ingredients": IngredientsPage,
    "/suppliers": SuppliersPage,
    "/inventory": InventoryPage,
    "/production": ProductionPage,
    "/invoices": InvoicesPage,
    "/documents": DocumentsPage,
  };
  const Page = routes[path];
  return Page ? <Page /> : <DashboardPage />;
}
