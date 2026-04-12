import sqlite3

conn = sqlite3.connect("gifts.db")
cursor = conn.cursor()

cursor.execute("DROP TABLE IF EXISTS gifts")

cursor.execute("""
CREATE TABLE gifts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    description TEXT,
    link TEXT,
    image TEXT,
    reserved INTEGER DEFAULT 0,
    reserved_by TEXT
)
""")

cursor.executemany("""
INSERT INTO gifts (name, description, link, image) VALUES (?, ?, ?, ?)
""", [
    (
        "AirPods",
        "Беспроводные наушники Apple",
        "https://apple.com",
        "https://via.placeholder.com/300x200"
    ),
    (
        "Книга",
        "Хочу интересную книгу",
        "https://ozon.ru",
        "https://via.placeholder.com/300x200"
    ),
    (
        "LEGO",
        "Набор LEGO",
        "https://lego.com",
        "https://via.placeholder.com/300x200"
    )
])

conn.commit()
conn.close()