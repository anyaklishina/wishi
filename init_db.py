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
    reserved_by TEXT,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
)
""")

cursor.executemany("""
INSERT INTO gifts (name, description, link, image) VALUES (?, ?, ?, ?)
""", [
    (
        "Серьги луна в готическом стиле",
        "лепота",
        "https://www.wildberries.ru/catalog/314249647/detail.aspx?size=474520846",
        "https://optim.tildacdn.pub/tild6164-3564-4266-b266-643563336437/-/format/webp/_.png.webp"
    )
])

conn.commit()
conn.close()
