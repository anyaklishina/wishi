from flask import Flask, jsonify, request, render_template
from flask import send_from_directory
import sqlite3
import os

if not os.path.exists("gifts.db"):
    import init_db

app = Flask(__name__)

def get_db():
    return sqlite3.connect("gifts.db")

@app.route('/favicon.png')
def favicon():
    return send_from_directory('.', 'favicon.png')

@app.route("/")
def home():
    return render_template("index.html")


@app.route("/gifts", methods=["GET"])
def get_gifts():
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT id, name, description, link, image, reserved, reserved_by
        FROM gifts
    """)

    rows = cursor.fetchall()

    gifts = []
    for row in rows:
        gifts.append({
            "id": row[0],
            "name": row[1],
            "description": row[2],
            "link": row[3],
            "image": row[4],
            "reserved": bool(row[5]),
            "reserved_by": row[6]
        })

    conn.close()
    return jsonify(gifts)


@app.route("/reserve/<int:gift_id>", methods=["POST"])
def reserve_gift(gift_id):
    data = request.json
    name = data.get("name", "Аноним")

    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("SELECT reserved FROM gifts WHERE id = ?", (gift_id,))
    result = cursor.fetchone()

    if result[0]:
        return {"error": "Already reserved"}, 400

    cursor.execute(
        "UPDATE gifts SET reserved = 1, reserved_by = ? WHERE id = ?",
        (name, gift_id)
    )

    conn.commit()
    conn.close()

    return {"success": True}


@app.route("/unreserve/<int:gift_id>", methods=["POST"])
def unreserve_gift(gift_id):
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("""
        UPDATE gifts
        SET reserved = 0, reserved_by = NULL
        WHERE id = ?
    """, (gift_id,))

    conn.commit()
    conn.close()

    return {"success": True}


import os

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)