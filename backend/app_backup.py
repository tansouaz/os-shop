from flask import Flask, jsonify, request
from flask_cors import CORS
import sqlite3
import os

app = Flask(__name__)
CORS(app)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATABASE = os.path.join(BASE_DIR, "database.db")


def get_db_connection():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

DB_PATH = "database.db"

@app.route("/")
def home():
    return jsonify({"message": "OS backend is running"})


@app.route("/api/products", methods=["GET"])
def get_products():
    category = request.args.get("category")

    conn = get_db_connection()

    if category:
        products = conn.execute(
            "SELECT * FROM products WHERE category = ?",
            (category,)
        ).fetchall()
    else:
        products = conn.execute(
            "SELECT * FROM products"
        ).fetchall()

    conn.close()

    return jsonify([dict(row) for row in products])


@app.route("/api/cart", methods=["POST"])
def add_to_cart():
    data = request.get_json()

    user_id = data.get("user_id")
    guest_id = data.get("guest_id")
    product_id = data.get("product_id")
    quantity = data.get("quantity", 1)
    size = data.get("size")

    if not product_id:
        return jsonify({"error": "product_id is required"}), 400

    if not size:
        return jsonify({"error": "size is required"}), 400

    if not user_id and not guest_id:
        return jsonify({"error": "user_id or guest_id is required"}), 400

    conn = get_db_connection()

    if user_id:
        existing = conn.execute(
            "SELECT * FROM cart_items WHERE user_id = ? AND product_id = ? AND size = ?",
            (user_id, product_id, size)
        ).fetchone()

        if existing:
            conn.execute(
                "UPDATE cart_items SET quantity = quantity + ? WHERE id = ?",
                (quantity, existing["id"])
            )
        else:
            conn.execute(
                "INSERT INTO cart_items (user_id, product_id, quantity, size) VALUES (?, ?, ?, ?)",
                (user_id, product_id, quantity, size)
            )

    elif guest_id:
        existing = conn.execute(
            "SELECT * FROM cart_items WHERE guest_id = ? AND product_id = ? AND size = ?",
            (guest_id, product_id, size)
        ).fetchone()

        if existing:
            conn.execute(
                "UPDATE cart_items SET quantity = quantity + ? WHERE id = ?",
                (quantity, existing["id"])
            )
        else:
            conn.execute(
                "INSERT INTO cart_items (guest_id, product_id, quantity, size) VALUES (?, ?, ?, ?)",
                (guest_id, product_id, quantity, size)
            )

    conn.commit()
    conn.close()

    return jsonify({"message": "Product added to cart successfully"})


@app.route("/api/cart", methods=["GET"])
def get_cart():
    user_id = request.args.get("user_id")
    guest_id = request.args.get("guest_id")

    if not user_id and not guest_id:
        return jsonify({"error": "user_id or guest_id is required"}), 400

    conn = get_db_connection()

    if user_id:
        items = conn.execute("""
            SELECT
                cart_items.id,
                cart_items.quantity,
                cart_items.size,
                products.id AS product_id,
                products.name,
                products.price,
                products.image,
                products.description,
                products.category
            FROM cart_items
            JOIN products ON cart_items.product_id = products.id
            WHERE cart_items.user_id = ?
        """, (user_id,)).fetchall()
    else:
        items = conn.execute("""
            SELECT
                cart_items.id,
                cart_items.quantity,
                cart_items.size,
                products.id AS product_id,
                products.name,
                products.price,
                products.image,
                products.description,
                products.category
            FROM cart_items
            JOIN products ON cart_items.product_id = products.id
            WHERE cart_items.guest_id = ?
        """, (guest_id,)).fetchall()

    conn.close()

    return jsonify([dict(row) for row in items])


@app.route("/api/cart/<int:item_id>", methods=["DELETE"])
def remove_cart_item(item_id):
    conn = get_db_connection()
    conn.execute("DELETE FROM cart_items WHERE id = ?", (item_id,))
    conn.commit()
    conn.close()

    return jsonify({"message": "Cart item removed successfully"})

@app.route("/signup", methods=["POST"])
def signup():
    data = request.get_json()

    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = (data.get("password") or "").strip()

    if not name or not email or not password:
        return jsonify({"message": "Missing required fields"}), 400

    conn = get_db_connection()
    cursor = conn.cursor()

    existing_user = cursor.execute(
        "SELECT id FROM users WHERE email = ?",
        (email,)
    ).fetchone()

    if existing_user:
        conn.close()
        return jsonify({"message": "Email already exists"}), 409

    cursor.execute(
        "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
        (name, email, password)
    )
    conn.commit()

    user_id = cursor.lastrowid

    user = cursor.execute(
        "SELECT id, name, email FROM users WHERE id = ?",
        (user_id,)
    ).fetchone()

    conn.close()

    return jsonify({
        "message": "Signup successful",
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"],
        }
    }), 201


@app.route("/login", methods=["POST"])
def login():
    data = request.get_json()

    email = (data.get("email") or "").strip().lower()
    password = (data.get("password") or "").strip()

    if not email or not password:
        return jsonify({"message": "Missing email or password"}), 400

    conn = get_db_connection()
    user = conn.execute(
        "SELECT id, name, email, password FROM users WHERE email = ?",
        (email,)
    ).fetchone()
    conn.close()

    if not user or user["password"] != password:
        return jsonify({"message": "Invalid email or password"}), 401

    return jsonify({
        "message": "Login successful",
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"],
        }
    }), 200
    
if __name__ == "__main__":
    app.run(debug=True)