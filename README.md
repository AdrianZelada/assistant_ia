# function-calling

A full-stack reference web application demonstrating real **AI function calling** (tool use) with the Claude/Anthropic API.

The app exposes a product catalog alongside an intelligent chat interface: the user types natural language queries, Claude decides which tool to invoke, the backend executes the query against a SQLite database, and the DataTables product table updates live — no page reload required.

---

## Key Features

- **AI chat over WebSockets** — no polling, no REST for chat communication
- **Real function calling** — Claude autonomously decides between `get_products` and `filter_products` based on the query
- **Live table filtering** — the DataTables table updates instantly when a `tool_use` event is received from the server
- **Typed filter operators per field:**
  - Text (`nombre`, `sku`, `categoria`): `equals` / `contains`
  - Date (`ultima_actualizacion`): `gte` / `lte`
  - Numeric (`stock`): `gte` / `lte` / `between`
- **100 pre-seeded products** with varied categories, stock levels, and dates
- Strictly **read-only** — no create, update, or delete endpoints exist anywhere

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Language | TypeScript (strict mode) |
| Backend | Node.js + Express 5 |
| Database | SQLite via `better-sqlite3` |
| WebSockets | `ws` |
| AI / LLM | Anthropic Claude (`claude-sonnet-4-6`) via `@anthropic-ai/sdk` |
| Frontend | Vanilla HTML + CSS + JavaScript |
| Data tables | DataTables 2.x (jQuery, CDN) |
| TS runtime | `tsx` (development) |

---

## Prerequisites

- **Node.js** v18 or higher
- **npm** v9 or higher
- **Anthropic API key** — get one at [console.anthropic.com](https://console.anthropic.com)

---

## Installation

```bash
# 1. Clone or download the repository
git clone <repo-url>
cd function-calling

# 2. Install dependencies
npm install
```

---

## Configuration

Create a `.env` file at the project root (a template is already provided):

```bash
# .env
ANTHROPIC_API_KEY=sk-ant-...
```

> The `.env` file is listed in `.gitignore` — it will never be committed to the repository.

---

## Running the Project

```bash
# Development mode (auto-reload with tsx watch)
npm run dev
```

The app is available at **http://localhost:3000**

### Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start server with hot-reload (`tsx watch`) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled build (`node dist/server.js`) |
| `npm run seed` | Regenerate the 100 products in the database |

> The seed runs automatically on server startup if the table is empty.

---

## Architecture

### Project Structure

```
function-calling/
├── src/
│   ├── server.ts           # Entry point: Express + HTTP server + WebSocket
│   ├── db/
│   │   ├── database.ts     # better-sqlite3 instance
│   │   ├── schema.ts       # CREATE TABLE productos
│   │   └── seed.ts         # Generates 100 sample products
│   ├── routes/
│   │   └── productos.ts    # GET /api/productos
│   └── ws/
│       ├── wsServer.ts     # WebSocketServer attached to the HTTP server
│       ├── chatHandler.ts  # Claude loop: tool_use handling + final response
│       ├── tools.ts        # Tool definitions (schemas) for Claude
│       └── toolExecutor.ts # Executes tools against SQLite
├── public/
│   └── index.html          # UI: chat panel (left) + DataTables (right)
├── data/
│   └── productos.db        # SQLite file generated at runtime (gitignored)
├── .env                    # Environment variables (gitignored)
├── tsconfig.json
└── package.json
```

### Query Flow

```
User types a message
        │
        ▼
  WebSocket (client)
  { type: "message", content: "..." }
        │
        ▼
  wsServer.ts  ──►  chatHandler.ts
                         │
                         ▼
                   Anthropic API
                   (claude-sonnet-4-6)
                         │
                    stop_reason?
                         │
              ┌──────────┴──────────┐
           tool_use              end_turn
              │                     │
              ▼                     ▼
        toolExecutor.ts      { type: "response" }
        (SQLite query)              │
              │                     ▼
              ▼               Frontend: append
        WS event sent:        message to chat
        { type: "tool_use",
          tool: "...",
          filters: [...] }
              │
              ▼
        Frontend: applyFilters()
        DataTables.draw()
```

### WebSocket Protocol

| Direction | Message |
|-----------|---------|
| Client → Server | `{ "type": "message", "content": "..." }` |
| Server → Client | `{ "type": "tool_use", "tool": "filter_products", "filters": [...] }` |
| Server → Client | `{ "type": "tool_use", "tool": "get_products", "filters": [] }` |
| Server → Client | `{ "type": "response", "content": "..." }` |
| Server → Client | `{ "type": "error", "content": "..." }` |

### Available Tools for Claude

| Tool | Description |
|------|-------------|
| `get_products` | Returns all products (resets any active filters) |
| `filter_products` | Filters products by field with typed operators |

**Filter operators by field type:**

| Field | Type | Operators |
|-------|------|-----------|
| `nombre`, `sku`, `categoria` | Text | `equals`, `contains` |
| `ultima_actualizacion` | Date (YYYY-MM-DD) | `gte`, `lte` |
| `stock` | Numeric | `gte`, `lte`, `between` |

---

## Example Queries

Once the server is running and the API key is configured, try these queries in the chat:

```
How many Electronics products are there?
Show me products with stock between 10 and 50
Which products were updated after 2025-01-01?
Clothing products containing "Camisa"
Show me all products
```
