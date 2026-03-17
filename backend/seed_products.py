import sqlite3
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATABASE = os.path.join(BASE_DIR, "database.db")

products = [
    ("Minimal Jacket", 120, "jackets", "/images/man/man-jacket/man-jacket01.png", "Premium minimal jacket for everyday style."),
    ("Classic Jacket", 118, "jackets", "/images/man/man-jacket/man-jacket02.png", "Classic clean-fit jacket."),
    ("Urban Jacket", 125, "jackets", "/images/man/man-jacket/man-jacket03.png", "Modern urban jacket with premium feel."),
    ("Premium Jacket", 130, "jackets", "/images/man/man-jacket/man-jacket04.png", "Luxury minimal jacket."),

    ("Striped Polo", 68, "polos", "/images/man/man-polo-tshirts/man-polo01.png", "Premium striped polo."),
    ("Classic Polo", 70, "polos", "/images/man/man-polo-tshirts/man-polo02.png", "Classic polo shirt."),
    ("Black Polo", 72, "polos", "/images/man/man-polo-tshirts/man-polo03.png", "Black premium polo."),
    ("Soft Polo", 69, "polos", "/images/man/man-polo-tshirts/man-polo04.png", "Soft textured polo."),
    ("Modern Polo", 71, "polos", "/images/man/man-polo-tshirts/man-polo05.png", "Modern cut polo shirt."),
    ("Light Polo", 67, "polos", "/images/man/man-polo-tshirts/man-polo06.png", "Light premium polo."),

    ("Runner Shoes", 110, "shoes", "/images/man/man-shoes/man-shoes01.png", "Comfortable runner shoes."),
    ("Minimal Boots", 132, "shoes", "/images/man/man-shoes/man-shoes02.png", "Minimal boots."),
    ("Sport Shoes", 115, "shoes", "/images/man/man-shoes/man-shoes03.png", "Sport-inspired shoes."),
    ("Classic Sneakers", 119, "shoes", "/images/man/man-shoes/man-shoes04.png", "Classic sneakers."),
    ("Canvas High", 108, "shoes", "/images/man/man-shoes/man-shoes05.png", "Canvas high sneakers."),
    ("Active Sneakers", 122, "shoes", "/images/man/man-shoes/man-shoes06.png", "Active lifestyle sneakers."),

    ("Basic Tee", 35, "tshirts", "/images/man/man-t-shirts/man-tshort01.png.png", "Basic premium tee."),
    ("Red Tee", 36, "tshirts", "/images/man/man-t-shirts/man-tshort02.png", "Red minimal tee."),
    ("Sleeveless Tee", 34, "tshirts", "/images/man/man-t-shirts/man-tshort03.png", "Sleeveless casual tee."),
    ("Yellow Tee", 38, "tshirts", "/images/man/man-t-shirts/man-tshort04.png", "Yellow casual tee."),
    ("Dark Tee", 37, "tshirts", "/images/man/man-t-shirts/man-tshort05.png", "Dark premium tee."),
    ("Checked Shirt", 42, "tshirts", "/images/man/man-t-shirts/man-tshort06.png", "Checked casual shirt."),
    ("Sport Tee", 35, "tshirts", "/images/man/man-t-shirts/man-tshort07.png", "Sport tee."),
    ("White Tee", 33, "tshirts", "/images/man/man-t-shirts/man-tshort08.png", "White everyday tee."),
    ("Coral Tee", 36, "tshirts", "/images/man/man-t-shirts/man-tshort09.png", "Coral minimal tee."),
    ("Red Long Sleeve", 39, "tshirts", "/images/man/man-t-shirts/man-tshort10.png", "Long sleeve red tee."),
    ("Casual Long Sleeve", 40, "tshirts", "/images/man/man-t-shirts/man-tshort11.png", "Casual long sleeve."),
    ("Green Polo Tee", 38, "tshirts", "/images/man/man-t-shirts/man-tshort12.png", "Green casual tee."),

    ("Light Trousers", 85, "trousers", "/images/man/man-trousers/man-trousers01.png", "Light trousers."),
    ("Navy Trousers", 88, "trousers", "/images/man/man-trousers/man-trousers02.png", "Navy trousers."),
    ("Slim Trousers", 86, "trousers", "/images/man/man-trousers/man-trousers03.png", "Slim fit trousers."),
    ("Sand Trousers", 89, "trousers", "/images/man/man-trousers/man-trousers04.png", "Sand color trousers."),
    ("Black Trousers", 92, "trousers", "/images/man/man-trousers/man-trousers05.png", "Black trousers."),
    ("Short Trousers", 75, "trousers", "/images/man/man-trousers/man-trousers06.png", "Short trousers.")
]

conn = sqlite3.connect(DATABASE)
cursor = conn.cursor()

cursor.execute("DELETE FROM products")

cursor.executemany("""
INSERT INTO products (name, price, category, image, description)
VALUES (?, ?, ?, ?, ?)
""", products)

conn.commit()
conn.close()

print("Products seeded successfully.")