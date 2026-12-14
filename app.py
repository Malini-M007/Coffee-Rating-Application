import os
import sqlite3
import threading
from flask import Flask, jsonify, render_template

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATABASE_PATH = os.path.join(BASE_DIR, "database.db")

DEFAULT_COFFEES = [
    "Espresso",
    "Cappuccino",
    "Latte",
    "Mocha",
    "Americano",
    "Flat White",
]

app = Flask(__name__)
db_lock = threading.Lock()


def get_db_connection():
    """Create and return a SQLite database connection with Row factory."""
    conn = sqlite3.connect(DATABASE_PATH, timeout=10.0)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Initialize the database table and seed default coffees if empty."""
    with db_lock:
        conn = get_db_connection()
        try:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS items (
                    id INTEGER PRIMARY KEY,
                    name TEXT NOT NULL,
                    votes INTEGER DEFAULT 0
                )
                """
            )
            count = conn.execute("SELECT COUNT(*) FROM items").fetchone()[0]
            if count == 0:
                conn.executemany(
                    "INSERT INTO items (name, votes) VALUES (?, 0)",
                    [(name,) for name in DEFAULT_COFFEES],
                )
            conn.commit()
        finally:
            conn.close()


# Ensure database and default items exist when the app starts
init_db()


@app.route("/")
def index():
    """Render the main coffee voting page."""
    return render_template("index.html")


@app.route("/items", methods=["GET"])
def get_items():
    """Return all coffee items sorted by votes in descending order."""
    conn = get_db_connection()
    try:
        rows = conn.execute(
            "SELECT id, name, votes FROM items ORDER BY votes DESC, id ASC"
        ).fetchall()
        items = [dict(row) for row in rows]
        return jsonify(items), 200
    finally:
        conn.close()


@app.route("/items/<int:item_id>/vote", methods=["POST"])
def vote_item(item_id):
    """Increment the vote count for the specified coffee item."""
    with db_lock:
        conn = get_db_connection()
        try:
            existing = conn.execute(
                "SELECT id FROM items WHERE id = ?", (item_id,)
            ).fetchone()
            if existing is None:
                return jsonify({"error": "Coffee item not found"}), 404

            conn.execute(
                "UPDATE items SET votes = votes + 1 WHERE id = ?", (item_id,)
            )
            conn.commit()

            updated = conn.execute(
                "SELECT id, name, votes FROM items WHERE id = ?", (item_id,)
            ).fetchone()
            return jsonify(dict(updated)), 200
        finally:
            conn.close()


if __name__ == "__main__":
    init_db()
    app.run(debug=True)
