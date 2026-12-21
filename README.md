<img src="readme-banner.png" alt="OpenKitchen preview" />

# OpenKitchen

[![Deploy with Clawnify](https://app.clawnify.com/deploy-button.svg)](https://app.clawnify.com/deploy?repo=clawnify/OpenKitchen)

Part of the [Clawnify v1 library](https://www.clawnify.com/v1/recipe-costing?utm_source=github&utm_medium=readme&utm_campaign=OpenKitchen): working internal apps you add to your workspace and adapt to your business.

Open-source **restaurant & central-kitchen back-of-house software** — a free,
self-hostable alternative to Apicbase, MarketMan, Craftable, MarginEdge, Restaurant365,
xtraCHEF, WISK, meez, Nory, Fullsoon and Supy. It owns your kitchen's cost graph —
ingredients, supplier prices, recipes and sub-recipe preps, food cost, inventory,
production and supplier invoices — and tracks licenses, permits, leases and HACCP
certificates with expiry reminders.

**Restaurant inventory management, recipe costing, food-cost control and invoice
processing** for independent restaurants, multi-site groups, central/commissary
kitchens, catering companies, bakeries and cloud kitchens — without the per-seat SaaS bill.

Built on the [Clawnify](https://clawnify.com) template format. React + Hono + D1 on
Cloudflare Workers. Deploy your own copy in minutes, customize freely, own the data.

## The idea: record vs action

Most tools in this space bolt a chatbot onto a dashboard. OpenKitchen inverts it.
**The app is the system of record; your Clawnify agent is the system of action** —
reachable on WhatsApp and email:

- **You** send a photo of a supplier invoice → the agent reads it, logs the lines, and
  reconciles the new costs into your ingredients and price history.
- The app recomputes **food cost** for every affected dish and flags any that crossed
  its target margin.
- The agent forecasts next week's volume, drafts **reorder** lists, and chases your
  **license / HACCP renewals** before they lapse.

The app does the deterministic math (cost roll-up, variance, reorder points, cost
drift) and exposes it as a clean JSON API; the agent does the judgement. See
[`agent.md`](./agent.md) for the full contract and playbook.

## What it does

- **Recipes & preps** — recursive bill of materials (dishes built from ingredients and
  nested sub-recipes), rolled-up cost per portion, margin and food-cost % against target.
- **Ingredients & suppliers** — cost per unit kept fresh from reconciled invoices, with
  full supplier price history and allergen tracking.
- **Invoices** — supplier invoices with line items; one click (or the agent) reconciles
  costs and appends price history. Cost drift surfaces on the dashboard.
- **Inventory & production** — stock counts vs par, production runs that drive
  theoretical usage, and a variance view. Reorder suggestions for anything below par.
- **Documents** — licenses, permits, leases and HACCP certificates with a
  valid → expiring → expired lifecycle the agent watches.

Out of scope by design: statutory double-entry books, VAT and e-invoicing — that's
[`open-books`](https://github.com/clawnify/OpenBooks), which OpenKitchen sits neatly
beside.

## Develop

```bash
pnpm install
pnpm dev          # local dev at http://localhost:5173
```

With an empty database the app seeds a small central-kitchen sample so the dashboard
looks alive before you've entered anything.

## Deploy

```bash
pnpm deploy       # deploy to Clawnify
```

## Open-source alternative to popular restaurant back-of-house software

OpenKitchen is a free, self-hostable alternative to the leading restaurant
back-of-house and inventory platforms. If you're comparing tools, it covers the same
core jobs — recipe costing, food-cost tracking, inventory counts, supplier invoices and
purchasing — with an AI agent doing the day-to-day work over chat:

- **Back-office & food-cost suites** — Apicbase, MarketMan, Craftable, MarginEdge,
  Restaurant365, xtraCHEF by Toast, Marketman, Optimum Control.
- **Inventory & stock counting** — WISK, Supy, Sculpture Hospitality, Yellow Dog.
- **Recipe & menu costing** — meez, Melba, ReciPal, FoodMeUp.
- **AI forecasting & ordering** — Nory, Fullsoon, Praedixa, Lineup.ai.

Unlike per-seat SaaS, you deploy your own copy, own your data, and pay no monthly
per-location fee.

**Keywords:** restaurant inventory management software, recipe costing software, food
cost software, restaurant back-office software, central kitchen software, commissary
kitchen management, catering software, HACCP tracking, supplier invoice management,
open-source restaurant software.

<!-- clawnify:access:start -->
## Sign-in and access

On [Clawnify](https://clawnify.com), sign-in, access and roles are run by the platform, not written into this app: they are the code where one mistake exposes your data.

- **One sign-in for every app.** Your team signs in to Clawnify once. This app has no login page, password reset or user table of its own.
- **Private by default.** Only your workspace's members and agents can open it. Every other request is refused before it reaches the app's code. Owners can require two-factor sign-in.
- **People and roles.** Each request carries the verified person (`user(c)` from `@clawnify/app`), and `members(env)` (0.4.20 and later) lists the workspace with names, photos and roles. `hasRole(c, "admin")` keeps an action to admins on Team plans and above.
- **Public only where declared.** As shipped, every path is private. To open one to anyone, such as a form or a webhook, list it under `api.public_routes` in `clawnify.json`.

Running this app outside Clawnify? There is no sign-in in the code, so put your own in front of it. [How access works](https://docs.clawnify.com/concepts/apps/#who-can-open-your-app)
<!-- clawnify:access:end -->

## License

MIT. See [LICENSE](LICENSE).
