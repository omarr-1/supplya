# Supplya

Egyptian B2B/B2C supplier marketplace. The bilingual React storefront comes from the Hostinger prototype. PocketBase owns authentication, SQLite persistence, and per-record authorization.

## Run locally

1. Install Node.js 24 and [PocketBase 0.40.4](https://github.com/pocketbase/pocketbase/releases/tag/v0.40.4). Put the PocketBase executable on PATH, or set `POCKETBASE_BIN` to its absolute path.
2. Run `npm ci` and then `npm run dev`. Open <http://localhost:3000>.
3. Use **Become a supplier** to create a supplier account, then submit a listing and optionally add products. Buyers can register from **Sign in → Create an account**.

Startup runs the checked-in migrations and seeds fictional directory listings. The database persists in `apps/pocketbase/pb_data` by default. Set `SUPPLYA_DB_DIR` to use a different directory. To run a production build locally, use `npm run build` and then `npm start`.

### Provision a marketplace admin

From `apps/pocketbase`, run `pocketbase superuser upsert ADMIN_EMAIL ADMIN_PASSWORD` using the same data directory as the app. Open the PocketBase administration console at <http://localhost:8090/_/>. In **users**, create a user with role **admin** or update an existing trusted user. Sign in to Supplya with that user and open <http://localhost:3000/admin>.

### Try the marketplace

1. Submit a supplier listing. It appears in the supplier dashboard as pending.
2. Sign in as an admin to approve the listing in **Suppliers**. Browse it under **Find suppliers**.
3. Sign in as a buyer, save the supplier, and request a quotation using a quantity at or above its minimum order.
4. In the supplier dashboard, reply to the inquiry with a proposed price in EGP. The buyer can see the reply in their dashboard.
5. As the supplier, request Pro or Premium. An admin can approve the requested plan under **Memberships**. The supplier can see the active plan and pending request under **Membership & billing**.

Each quote is visible to its buyer, the receiving supplier, and marketplace administrators. The bundled listings are fictional and ownerless until assigned to a supplier account by an administrator. Memberships are reviewed manually and collect no payment. The code export supplies migrations and demo records. Existing Hostinger users, inquiries, and listings require a separate data migration.

For hosting, use a persistent PocketBase volume and serve the React app over HTTPS. The web app forwards only marketplace REST and realtime endpoints to PocketBase. Keep PocketBase's administrative console on a private network. Set `POCKETBASE_URL` when running PocketBase separately and configure backups, your canonical origin, and email delivery before a public launch.
