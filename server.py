import argparse
import hmac
import json
import os
import re
import sqlite3
from contextlib import closing
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

ROOT = Path(__file__).resolve().parent
DB = Path(os.environ.get("SUPPLYA_DB", ROOT / "data" / "supplya.sqlite3"))
ADMIN_KEY = os.environ.get("SUPPLYA_ADMIN_KEY", "supplya-demo")
CATEGORIES = ["Packaging & Printing", "Textiles & Apparel", "Food & Agriculture",
              "Metals & Fabrication", "Plastics & Rubber", "Furniture & Wood",
              "Construction Materials", "Chemicals & Cosmetics", "Electrical & Electronics",
              "Machinery & Automotive", "Paper & Stationery", "Manufacturing Services", "Other"]
LOCATIONS = ["Cairo", "Giza", "Alexandria", "Sharqia", "Qalyubia", "Monufia", "Dakahlia",
             "Beheira", "Gharbia", "Kafr El Sheikh", "Damietta", "Port Said", "Ismailia",
             "Suez", "North Sinai", "South Sinai", "Red Sea", "Matrouh", "Fayoum",
             "Beni Suef", "Minya", "Assiut", "Sohag", "Qena", "Luxor", "Aswan", "New Valley"]
SEEDS = [
    ("NilePack Studio", "Packaging & Printing", "Cairo", "Factory", "B2B", 500, "Folding cartons, custom labels and branded packaging for food and retail.", 1),
    ("Delta Stitch Works", "Textiles & Apparel", "Sharqia", "Factory", "Both", 100, "Cut-and-sew production for uniforms, knitwear and private-label apparel.", 1),
    ("Alex Precision Metals", "Metals & Fabrication", "Alexandria", "Factory", "B2B", 50, "CNC machining, sheet-metal laser cutting and custom steel fabrication.", 0),
    ("Oasis Food Lab", "Food & Agriculture", "Giza", "Factory", "B2B", 250, "Small-batch spice blends, dry ingredients and private-label packing.", 0),
    ("Cedarline Workshop", "Furniture & Wood", "Damietta", "Workshop", "Both", 1, "Made-to-order cabinetry, retail fixtures and wood furniture.", 0),
    ("Bright Mold Egypt", "Plastics & Rubber", "Qalyubia", "Factory", "B2B", 1000, "Injection molding and custom tooling for industrial plastic components.", 0),
    ("Forge Service Co.", "Manufacturing Services", "Suez", "Service provider", "Both", 1, "Production equipment maintenance, installation and fabrication support.", 0),
    ("Cairo Circuit Works", "Electrical & Electronics", "Cairo", "Workshop", "Both", 10, "Prototype electronics assembly, cable harnesses and small production runs.", 0),
    ("Terra Mix Materials", "Construction Materials", "Monufia", "Factory", "B2B", 200, "Precast blocks, decorative concrete and custom paving components.", 0),
]

def connect():
    db = sqlite3.connect(DB)
    db.row_factory = sqlite3.Row
    db.execute("PRAGMA foreign_keys = ON")
    return db

def initialize():
    DB.parent.mkdir(parents=True, exist_ok=True)
    with closing(connect()) as db, db:
        db.executescript("""
            CREATE TABLE IF NOT EXISTS suppliers (
                id INTEGER PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL,
                location TEXT NOT NULL, kind TEXT NOT NULL, audience TEXT NOT NULL,
                moq INTEGER NOT NULL, description TEXT NOT NULL, email TEXT,
                featured INTEGER NOT NULL DEFAULT 0, demo INTEGER NOT NULL DEFAULT 0,
                status TEXT NOT NULL DEFAULT 'pending', created TEXT DEFAULT CURRENT_TIMESTAMP
            );
            CREATE TABLE IF NOT EXISTS leads (
                id INTEGER PRIMARY KEY, supplier_id INTEGER NOT NULL REFERENCES suppliers(id),
                name TEXT NOT NULL, email TEXT NOT NULL, quantity INTEGER NOT NULL,
                details TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new',
                created TEXT DEFAULT CURRENT_TIMESTAMP
            );
            CREATE TABLE IF NOT EXISTS metadata (key TEXT PRIMARY KEY);
        """)
        if db.execute("INSERT OR IGNORE INTO metadata VALUES ('seed-v1')").rowcount:
            db.executemany("""INSERT INTO suppliers
                (name, category, location, kind, audience, moq, description, featured, demo, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 'approved')""", SEEDS)

def field(data, key, limit, minimum=1):
    value = data.get(key)
    if not isinstance(value, str) or not minimum <= len(value.strip()) <= limit:
        raise ValueError(f"Enter a valid {key.replace('_', ' ')} ({minimum}–{limit} characters).")
    return value.strip()

def choice(data, key, values):
    value = data.get(key)
    if value not in values:
        raise ValueError(f"Select a valid {key}.")
    return value

def number(data, key):
    value = data.get(key)
    if type(value) is not int or not 1 <= value <= 100000000:
        raise ValueError(f"Enter a whole number from 1 to 100,000,000 for {key}.")
    return value

def email(data):
    value = field(data, "email", 254)
    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", value):
        raise ValueError("Enter a valid email address.")
    return value

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT / "public", **kwargs)

    def reply(self, status, data):
        body = json.dumps(data, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def read_body(self):
        length = int(self.headers.get("Content-Length", "0"))
        if not 0 < length <= 16384:
            raise ValueError("Request body must be between 1 byte and 16 KB.")
        data = json.loads(self.rfile.read(length))
        if not isinstance(data, dict):
            raise ValueError("Send a JSON object.")
        return data

    def do_GET(self):
        if urlsplit(self.path).path.startswith("/api/"):
            self.api("GET")
        else:
            super().do_GET()

    def do_POST(self):
        self.api("POST")

    def do_PATCH(self):
        self.api("PATCH")

    def api(self, method):
        url = urlsplit(self.path)
        path = url.path
        if path.startswith("/api/admin/"):
            key = self.headers.get("X-Admin-Key", "").encode()
            if not hmac.compare_digest(key, ADMIN_KEY.encode()):
                return self.reply(401, {"error": "Enter the correct admin key."})
        try:
            with closing(connect()) as db, db:
                status, result = self.route(db, method, path, parse_qs(url.query))
            self.reply(status, result)
        except ValueError as error:
            self.reply(400, {"error": str(error)})
        except sqlite3.Error:
            self.reply(503, {"error": "The database is temporarily unavailable."})

    def route(self, db, method, path, query):
        if method == "GET" and path == "/api/options":
            return 200, {"categories": CATEGORIES, "locations": LOCATIONS}

        if method == "GET" and path == "/api/suppliers":
            sql = """SELECT id, name, category, location, kind, audience, moq,
                       description, featured, demo FROM suppliers WHERE status = 'approved'"""
            args = []
            term = query.get("q", [""])[0].strip()
            if term:
                sql += " AND instr(lower(name || ' ' || description || ' ' || category || ' ' || location), lower(?)) > 0"
                args.append(term)
            for column in ("category", "location"):
                if query.get(column):
                    sql += f" AND {column} = ?"
                    args.append(query[column][0])
            if query.get("audience"):
                sql += " AND audience IN (?, 'Both')"
                args.append(query["audience"][0])
            sql += " ORDER BY featured DESC, name COLLATE NOCASE"
            return 200, [dict(row) for row in db.execute(sql, args)]

        if method == "POST" and path == "/api/suppliers":
            data = self.read_body()
            row = db.execute("""INSERT INTO suppliers
                (name, email, category, location, kind, audience, moq, description)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)""", (
                field(data, "name", 100), email(data), choice(data, "category", CATEGORIES),
                choice(data, "location", LOCATIONS),
                choice(data, "kind", ["Factory", "Workshop", "Service provider"]),
                choice(data, "audience", ["B2B", "B2C", "Both"]),
                number(data, "moq"), field(data, "description", 500, 15)))
            return 201, {"id": row.lastrowid, "status": "pending"}

        if method == "POST" and path == "/api/leads":
            data = self.read_body()
            supplier = db.execute("SELECT moq FROM suppliers WHERE id = ? AND status = 'approved'",
                                  (number(data, "supplier_id"),)).fetchone()
            if supplier is None:
                return 404, {"error": "This supplier is unavailable."}
            quantity = number(data, "quantity")
            if quantity < supplier["moq"]:
                raise ValueError(f"This supplier requires at least {supplier['moq']} units.")
            row = db.execute("""INSERT INTO leads (supplier_id, name, email, quantity, details)
                VALUES (?, ?, ?, ?, ?)""", (data["supplier_id"], field(data, "name", 100),
                email(data), quantity, field(data, "details", 1000, 10)))
            return 201, {"id": row.lastrowid, "status": "new"}

        if method == "GET" and path == "/api/admin/overview":
            return 200, {
                "suppliers": [dict(row) for row in db.execute(
                    "SELECT * FROM suppliers WHERE demo = 0 ORDER BY id DESC")],
                "leads": [dict(row) for row in db.execute("""SELECT leads.*, suppliers.name AS supplier
                    FROM leads JOIN suppliers ON suppliers.id = leads.supplier_id ORDER BY leads.id DESC""")],
            }

        match = re.fullmatch(r"/api/admin/(suppliers|leads)/([0-9]{1,12})", path)
        if method == "PATCH" and match:
            table, item_id = match.groups()
            choices = ["approved", "rejected", "pending"] if table == "suppliers" else ["new", "qualified", "closed"]
            status = choice(self.read_body(), "status", choices)
            restriction = " AND demo = 0" if table == "suppliers" else ""
            row = db.execute(f"UPDATE {table} SET status = ? WHERE id = ?{restriction}", (status, item_id))
            return (200, {"status": status}) if row.rowcount else (404, {"error": "Record not found."})

        return 404, {"error": "Endpoint not found."}

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Run the Supplya local marketplace.")
    parser.add_argument("--port", type=int, default=int(os.environ.get("PORT", "8000")))
    args = parser.parse_args()
    initialize()
    with ThreadingHTTPServer(("127.0.0.1", args.port), Handler) as server:
        print(f"Supplya is running at http://localhost:{args.port}", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
