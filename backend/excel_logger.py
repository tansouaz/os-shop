from pathlib import Path
from datetime import datetime
from openpyxl import load_workbook

BASE_DIR = Path(__file__).resolve().parent
EXCEL_FILE = BASE_DIR / "orders.xlsx"   # اگر اسم فایل را عوض نکردی، همین را با orders_database_template.xlsx جایگزین کن


def append_order_to_excel(order_data: dict):
    """
    order_data example:
    {
        "order_number": "ORD-1001",
        "tracking_number": "TRK-9999",
        "user_id": 1,
        "guest_id": None,
        "customer_name": "Tansu",
        "customer_email": "test@gmail.com",
        "customer_phone": "+905551112233",
        "shipping_address": "Bahçeşehir 2.kısım, Posta Cad, ...",
        "subtotal": 120.0,
        "shipping_fee": 0.0,
        "total": 120.0,
        "payment_status": "paid",
        "order_status": "confirmed",
        "items": [
            {
                "product_id": 5,
                "title": "Minimal Jacket",
                "size": "L",
                "quantity": 2,
                "unit_price": 60.0,
                "line_total": 120.0,
            }
        ]
    }
    """
    if not EXCEL_FILE.exists():
        raise FileNotFoundError(f"Excel file not found: {EXCEL_FILE}")

    wb = load_workbook(EXCEL_FILE)

    orders_ws = wb["Orders"]
    items_ws = wb["Order_Items"]

    created_at = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    # شیت Orders
    orders_ws.append([
        order_data.get("order_number"),
        order_data.get("tracking_number"),
        order_data.get("user_id"),
        order_data.get("guest_id"),
        order_data.get("customer_name"),
        order_data.get("customer_email"),
        order_data.get("customer_phone"),
        order_data.get("shipping_address"),
        order_data.get("subtotal"),
        order_data.get("shipping_fee"),
        order_data.get("total"),
        order_data.get("payment_status", "paid"),
        order_data.get("order_status", "confirmed"),
        created_at,
    ])

    # شیت Order_Items
    for item in order_data.get("items", []):
        items_ws.append([
            order_data.get("order_number"),
            item.get("product_id"),
            item.get("title"),
            item.get("size"),
            item.get("quantity"),
            item.get("unit_price"),
            item.get("line_total"),
            created_at,
        ])

    wb.save(EXCEL_FILE)