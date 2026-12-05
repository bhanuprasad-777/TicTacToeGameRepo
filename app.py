from flask import Flask, render_template, jsonify, request

app = Flask(__name__)

@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/check", methods=["POST"])
def check_winner():
    data = request.get_json()
    board = data.get("board", [])

    if len(board) != 9:
        return jsonify({"error": "Invalid board"}), 400

    winning_combinations = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ]

    for combo in winning_combinations:
        a, b, c = combo

        if board[a] and board[a] == board[b] == board[c]:
            return jsonify({
                "winner": board[a],
                "winning_cells": combo,
                "draw": False
            })

    if all(cell in ("X", "O") for cell in board):
        return jsonify({
            "winner": None,
            "winning_cells": [],
            "draw": True
        })

    return jsonify({
        "winner": None,
        "winning_cells": [],
        "draw": False
    })


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
