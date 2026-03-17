from flask import Flask, jsonify, request
from flask_cors import CORS
import sqlite3
import random
import string
from excel_logger import append_order_to_excel

app = Flask(__name__)
CORS(app)

DB_PATH = "database.db"


def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def generate_order_number():
    return "OS-" + "".join(random.choices(string.digits, k=8))


def generate_tracking_number():
    return "TRK-" + "".join(random.choices(string.ascii_uppercase + string.digits, k=8))


def column_exists(table_name, column_name):
    conn = get_db_connection()
    columns = conn.execute(f"PRAGMA table_info({table_name})").fetchall()
    conn.close()
    return any(col["name"] == column_name for col in columns)


@app.route("/", methods=["GET"])
def home():
    return jsonify({"message": "OS backend is running"})


@app.route("/api/products", methods=["GET"])
def get_products():
    conn = get_db_connection()
    products = conn.execute("SELECT * FROM products").fetchall()
    conn.close()
    return jsonify([dict(product) for product in products])


@app.route("/api/signup", methods=["POST"])
def signup():
    data = request.get_json() or {}
    name = data.get("name", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "").strip()

    if not name or not email or not password:
        return jsonify({"error": "All fields are required"}), 400

    conn = get_db_connection()
    cursor = conn.cursor()

    existing_user = cursor.execute(
        "SELECT * FROM users WHERE email = ?", (email,)
    ).fetchone()

    if existing_user:
        conn.close()
        return jsonify({"error": "Email already exists"}), 409

    cursor.execute(
        "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
        (name, email, password),
    )
    conn.commit()

    user_id = cursor.lastrowid
    user = cursor.execute(
        "SELECT id, name, email FROM users WHERE id = ?", (user_id,)
    ).fetchone()

    conn.close()
    return jsonify(dict(user)), 201


@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    email = data.get("email", "").strip().lower()
    password = data.get("password", "").strip()

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    conn = get_db_connection()
    user = conn.execute(
        "SELECT id, name, email FROM users WHERE email = ? AND password = ?",
        (email, password),
    ).fetchone()
    conn.close()

    if not user:
        return jsonify({"error": "Invalid email or password"}), 401

    return jsonify(dict(user))


@app.route("/api/cart", methods=["GET"])
def get_cart():
    user_id = request.args.get("user_id")
    guest_id = request.args.get("guest_id")

    if not user_id and not guest_id:
        return jsonify({"error": "user_id or guest_id is required"}), 400

    conn = get_db_connection()

    if guest_id and column_exists("cart_items", "guest_id"):
        cart_items = conn.execute(
            """
            SELECT
                cart_items.id,
                cart_items.user_id,
                cart_items.guest_id,
                cart_items.product_id,
                cart_items.quantity,
                cart_items.size,
                products.name,
                products.price,
                products.image,
                products.category,
                products.description
            FROM cart_items
            JOIN products ON cart_items.product_id = products.id
            WHERE cart_items.guest_id = ?
            ORDER BY cart_items.id DESC
            """,
            (guest_id,),
        ).fetchall()
    else:
        cart_items = conn.execute(
            """
            SELECT
                cart_items.id,
                cart_items.user_id,
                cart_items.product_id,
                cart_items.quantity,
                cart_items.size,
                products.name,
                products.price,
                products.image,
                products.category,
                products.description
            FROM cart_items
            JOIN products ON cart_items.product_id = products.id
            WHERE cart_items.user_id = ?
            ORDER BY cart_items.id DESC
            """,
            (user_id,),
        ).fetchall()

    conn.close()
    return jsonify([dict(item) for item in cart_items])


@app.route("/api/cart", methods=["POST"])
def add_to_cart():
    data = request.get_json() or {}

    user_id = data.get("user_id")
    guest_id = data.get("guest_id")
    product_id = data.get("product_id")
    quantity = int(data.get("quantity", 1))
    size = (data.get("size") or "").strip()

    if (not user_id and not guest_id) or not product_id or not size:
        return jsonify({"error": "user_id or guest_id, product_id and size are required"}), 400

    conn = get_db_connection()
    cursor = conn.cursor()

    has_guest_column = column_exists("cart_items", "guest_id")

    if guest_id and has_guest_column:
        existing_item = cursor.execute(
            """
            SELECT * FROM cart_items
            WHERE guest_id = ? AND product_id = ? AND size = ?
            """,
            (guest_id, product_id, size),
        ).fetchone()

        if existing_item:
            cursor.execute(
                """
                UPDATE cart_items
                SET quantity = quantity + ?
                WHERE id = ?
                """,
                (quantity, existing_item["id"]),
            )
        else:
            cursor.execute(
                """
                INSERT INTO cart_items (guest_id, product_id, quantity, size)
                VALUES (?, ?, ?, ?)
                """,
                (guest_id, product_id, quantity, size),
            )
    else:
        existing_item = cursor.execute(
            """
            SELECT * FROM cart_items
            WHERE user_id = ? AND product_id = ? AND size = ?
            """,
            (user_id, product_id, size),
        ).fetchone()

        if existing_item:
            cursor.execute(
                """
                UPDATE cart_items
                SET quantity = quantity + ?
                WHERE id = ?
                """,
                (quantity, existing_item["id"]),
            )
        else:
            cursor.execute(
                """
                INSERT INTO cart_items (user_id, product_id, quantity, size)
                VALUES (?, ?, ?, ?)
                """,
                (user_id, product_id, quantity, size),
            )

    conn.commit()
    conn.close()

    return jsonify({"message": "Product added to cart successfully"}), 201


@app.route("/api/cart/<int:item_id>", methods=["DELETE"])
def delete_cart_item(item_id):
    conn = get_db_connection()
    cursor = conn.cursor()

    existing_item = cursor.execute(
        "SELECT * FROM cart_items WHERE id = ?",
        (item_id,),
    ).fetchone()

    if not existing_item:
        conn.close()
        return jsonify({"error": "Cart item not found"}), 404

    cursor.execute("DELETE FROM cart_items WHERE id = ?", (item_id,))
    conn.commit()
    conn.close()

    return jsonify({"message": "Cart item deleted successfully"})


@app.route("/api/orders/checkout", methods=["POST"])
def create_order_from_checkout():
    data = request.get_json() or {}
    print("CHECKOUT DATA:", data)

    user_id = data.get("user_id")
    guest_id = data.get("guest_id")
    customer_name = (data.get("customer_name") or "").strip()
    customer_email = (data.get("customer_email") or "").strip().lower()
    customer_phone = (data.get("customer_phone") or "").strip()
    shipping_address = (data.get("shipping_address") or "").strip()

    items = data.get("items") or []
    subtotal = float(data.get("subtotal") or 0)
    shipping_fee = float(data.get("shipping_fee") or 0)
    total = float(data.get("total") or 0)

    if not customer_name or not customer_email or not shipping_address:
        return jsonify({
            "error": "customer_name, customer_email, and shipping_address are required"
        }), 400

    if not user_id and not guest_id:
        return jsonify({"error": "user_id or guest_id is required"}), 400

    if not items or not isinstance(items, list):
        return jsonify({"error": "Cart is empty"}), 400

    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        has_orders_guest_column = column_exists("orders", "guest_id")

        order_number = generate_order_number()
        tracking_number = generate_tracking_number()

        if has_orders_guest_column:
            cursor.execute(
                """
                INSERT INTO orders (
                    user_id, guest_id, order_number, tracking_number,
                    customer_name, customer_email, customer_phone,
                    shipping_address, subtotal, shipping_fee, total,
                    payment_status, order_status
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    user_id,
                    guest_id,
                    order_number,
                    tracking_number,
                    customer_name,
                    customer_email,
                    customer_phone,
                    shipping_address,
                    subtotal,
                    shipping_fee,
                    total,
                    "paid",
                    "processing",
                ),
            )
        else:
            cursor.execute(
                """
                INSERT INTO orders (
                    user_id, order_number, tracking_number,
                    customer_name, customer_email, customer_phone,
                    shipping_address, subtotal, shipping_fee, total,
                    payment_status, order_status
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    user_id,
                    order_number,
                    tracking_number,
                    customer_name,
                    customer_email,
                    customer_phone,
                    shipping_address,
                    subtotal,
                    shipping_fee,
                    total,
                    "paid",
                    "processing",
                ),
            )

        order_id = cursor.lastrowid
        excel_items = []

        for item in items:
            product_id = item.get("id")
            product_name = item.get("title", "")
            product_price = float(item.get("price") or 0)
            product_image = item.get("image", "")
            size = item.get("size", "")
            quantity = int(item.get("quantity") or 1)
            line_total = product_price * quantity

            cursor.execute(
                """
                INSERT INTO order_items (
                    order_id, product_id, product_name, product_price,
                    product_image, size, quantity, line_total
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    order_id,
                    product_id,
                    product_name,
                    product_price,
                    product_image,
                    size,
                    quantity,
                    line_total,
                ),
            )

            excel_items.append({
                "product_id": product_id,
                "title": product_name,
                "size": size,
                "quantity": quantity,
                "unit_price": product_price,
                "line_total": line_total,
            })

        has_cart_guest_column = column_exists("cart_items", "guest_id")

        if user_id:
            cursor.execute("DELETE FROM cart_items WHERE user_id = ?", (user_id,))
        elif guest_id and has_cart_guest_column:
            cursor.execute("DELETE FROM cart_items WHERE guest_id = ?", (guest_id,))

        conn.commit()

        excel_order_data = {
            "order_number": order_number,
            "tracking_number": tracking_number,
            "user_id": user_id,
            "guest_id": guest_id,
            "customer_name": customer_name,
            "customer_email": customer_email,
            "customer_phone": customer_phone,
            "shipping_address": shipping_address,
            "subtotal": subtotal,
            "shipping_fee": shipping_fee,
            "total": total,
            "payment_status": "paid",
            "order_status": "confirmed",
            "items": excel_items,
        }

        append_order_to_excel(excel_order_data)

        return jsonify({
            "message": "Order created successfully",
            "order_id": order_id,
            "order_number": order_number,
            "tracking_number": tracking_number,
        }), 201

    except Exception as e:
        conn.rollback()
        print("ORDER ERROR:", str(e))
        return jsonify({"error": str(e)}), 500

    finally:
        conn.close()


@app.route("/api/orders", methods=["GET"])
def get_orders():
    user_id = request.args.get("user_id")
    guest_id = request.args.get("guest_id")

    if not user_id and not guest_id:
        return jsonify({"error": "user_id or guest_id is required"}), 400

    conn = get_db_connection()
    has_orders_guest_column = column_exists("orders", "guest_id")

    if guest_id and has_orders_guest_column:
        orders = conn.execute(
            """
            SELECT *
            FROM orders
            WHERE guest_id = ?
            ORDER BY created_at DESC, id DESC
            """,
            (guest_id,),
        ).fetchall()
    else:
        orders = conn.execute(
            """
            SELECT *
            FROM orders
            WHERE user_id = ?
            ORDER BY created_at DESC, id DESC
            """,
            (user_id,),
        ).fetchall()

    result = []

    for order in orders:
        items = conn.execute(
            """
            SELECT *
            FROM order_items
            WHERE order_id = ?
            ORDER BY id DESC
            """,
            (order["id"],),
        ).fetchall()

        result.append({
            "id": order["id"],
            "order_number": order["order_number"],
            "tracking_number": order["tracking_number"],
            "customer_name": order["customer_name"],
            "customer_email": order["customer_email"],
            "customer_phone": order["customer_phone"],
            "shipping_address": order["shipping_address"],
            "subtotal": order["subtotal"],
            "shipping_fee": order["shipping_fee"],
            "total": order["total"],
            "payment_status": order["payment_status"],
            "order_status": order["order_status"],
            "created_at": order["created_at"],
            "items": [dict(item) for item in items],
        })

    conn.close()
    return jsonify(result)


@app.route("/api/orders/<int:order_id>", methods=["GET"])
def get_order_detail(order_id):
    user_id = request.args.get("user_id")
    guest_id = request.args.get("guest_id")

    if not user_id and not guest_id:
        return jsonify({"error": "user_id or guest_id is required"}), 400

    conn = get_db_connection()
    has_orders_guest_column = column_exists("orders", "guest_id")

    if guest_id and has_orders_guest_column:
        order = conn.execute(
            """
            SELECT *
            FROM orders
            WHERE id = ? AND guest_id = ?
            """,
            (order_id, guest_id),
        ).fetchone()
    else:
        order = conn.execute(
            """
            SELECT *
            FROM orders
            WHERE id = ? AND user_id = ?
            """,
            (order_id, user_id),
        ).fetchone()

    if not order:
        conn.close()
        return jsonify({"error": "Order not found"}), 404

    items = conn.execute(
        """
        SELECT *
        FROM order_items
        WHERE order_id = ?
        ORDER BY id DESC
        """,
        (order_id,),
    ).fetchall()

    conn.close()

    return jsonify({
        "id": order["id"],
        "order_number": order["order_number"],
        "tracking_number": order["tracking_number"],
        "customer_name": order["customer_name"],
        "customer_email": order["customer_email"],
        "customer_phone": order["customer_phone"],
        "shipping_address": order["shipping_address"],
        "subtotal": order["subtotal"],
        "shipping_fee": order["shipping_fee"],
        "total": order["total"],
        "payment_status": order["payment_status"],
        "order_status": order["order_status"],
        "created_at": order["created_at"],
        "items": [dict(item) for item in items],
    })


@app.route("/api/orders/lookup", methods=["GET"])
def lookup_order_by_number():
    order_number = (request.args.get("order_number") or "").strip()

    if not order_number:
        return jsonify({"error": "order_number is required"}), 400

    conn = get_db_connection()

    order = conn.execute(
        """
        SELECT *
        FROM orders
        WHERE order_number = ?
        """,
        (order_number,),
    ).fetchone()

    if not order:
        conn.close()
        return jsonify({"error": "Order not found"}), 404

    items = conn.execute(
        """
        SELECT *
        FROM order_items
        WHERE order_id = ?
        ORDER BY id DESC
        """,
        (order["id"],),
    ).fetchall()

    conn.close()

    return jsonify({
        "id": order["id"],
        "order_number": order["order_number"],
        "tracking_number": order["tracking_number"],
        "customer_name": order["customer_name"],
        "customer_email": order["customer_email"],
        "customer_phone": order["customer_phone"],
        "shipping_address": order["shipping_address"],
        "subtotal": order["subtotal"],
        "shipping_fee": order["shipping_fee"],
        "total": order["total"],
        "payment_status": order["payment_status"],
        "order_status": order["order_status"],
        "created_at": order["created_at"],
        "items": [dict(item) for item in items],
    })


if __name__ == "__main__":
    app.run(debug=True, port=5001)