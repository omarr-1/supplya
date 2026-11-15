# Supplya

Supplya is a local prototype of an Egyptian manufacturing directory for business and consumer buyers. It includes nine fictional suppliers, 13 industry categories, and all 27 Egyptian governorates.

## Run it

Install Python 3.10 or newer, then open a terminal in this folder.

```bash
python3 server.py
```

On Windows, you can use `py server.py`. Open [localhost:8000](http://localhost:8000). The server creates `data/supplya.sqlite3` on its first run. No packages or database setup are required.

## Try the full workflow

1. Search for **packaging** to find **NilePack Studio**. Open **Request a quote**, enter at least 500 units, and use a sample address such as `buyer@example.com`.
2. Open **Admin demo** with the key `supplya-demo`. Under **Quote requests**, find your request and save its status as **qualified**.
3. Click **List your business** and enter fictional company details. The listing starts as pending and is absent from public search.
4. Return to the admin inbox, switch the listing to **approved**, and save. Clear any existing directory filters and search for your new supplier.
5. Restart the server. Your listings, quote requests and statuses persist.

## How it works

| Layer | What it does |
| --- | --- |
| `public/` | Renders the directory, filters, listing forms, quote forms, and admin inbox using HTML, CSS, and JavaScript. |
| `server.py` | Serves the frontend and handles validated HTTP requests for supplier search, onboarding, quotes, and admin actions. |
| SQLite | Stores suppliers and leads. Each lead references the supplier that received the request. |

Public search returns approved listings. The server enforces the supplier's minimum order quantity and keeps contact emails in the admin inbox. Featured sample listings appear first to demonstrate paid visibility. Lead statuses demonstrate qualification. Both flows are ready to try with sample data. Billing, supplier accounts, and email delivery are outside this local prototype.

The development server binds to loopback and uses a shared demo admin key. Use fictitious contact details during demos. Set `SUPPLYA_ADMIN_KEY` to replace the local demo key and `SUPPLYA_DB` to choose a different SQLite file.
