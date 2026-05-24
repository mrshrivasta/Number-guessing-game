import os
import random

from flask import Flask, jsonify, render_template, request, session


app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "dev-secret-change-me")

DIFFICULTIES = {
    "easy": {"label": "Easy", "min": 1, "max": 50, "attempts": 8},
    "medium": {"label": "Medium", "min": 1, "max": 100, "attempts": 10},
    "hard": {"label": "Hard", "min": 1, "max": 500, "attempts": 12},
}


def make_game(difficulty="medium"):
    settings = DIFFICULTIES.get(difficulty, DIFFICULTIES["medium"])
    return {
        "difficulty": difficulty,
        "secret": random.randint(settings["min"], settings["max"]),
        "attempts_left": settings["attempts"],
        "attempts_used": 0,
        "finished": False,
        "won": False,
    }


def public_state(game):
    settings = DIFFICULTIES[game["difficulty"]]
    return {
        "difficulty": game["difficulty"],
        "difficultyLabel": settings["label"],
        "min": settings["min"],
        "max": settings["max"],
        "attemptsLeft": game["attempts_left"],
        "attemptsUsed": game["attempts_used"],
        "finished": game["finished"],
        "won": game["won"],
    }


def attempt_word(count):
    return "attempt" if count == 1 else "attempts"


@app.route("/")
def index():
    if "game" not in session:
        session["game"] = make_game()

    return render_template("index.html", difficulties=DIFFICULTIES)


@app.post("/api/start")
def start_game():
    payload = request.get_json(silent=True) or {}
    difficulty = payload.get("difficulty", "medium")

    if difficulty not in DIFFICULTIES:
        difficulty = "medium"

    game = make_game(difficulty)
    session["game"] = game
    return jsonify({"message": "Generating number...", "game": public_state(game)})


@app.post("/api/guess")
def guess_number():
    game = session.get("game") or make_game()
    payload = request.get_json(silent=True) or {}
    raw_guess = str(payload.get("guess", "")).strip()

    if raw_guess == "":
        return jsonify({"ok": False, "message": "Please enter a guess.", "game": public_state(game)}), 400

    if not raw_guess.lstrip("-").replace(".", "", 1).isdigit():
        return jsonify({"ok": False, "message": "Enter a number.", "game": public_state(game)}), 400

    if "." in raw_guess:
        return jsonify({"ok": False, "message": "Whole numbers only.", "game": public_state(game)}), 400

    guess = int(raw_guess)
    settings = DIFFICULTIES[game["difficulty"]]

    if guess <= 0:
        return jsonify({"ok": False, "message": "Enter a valid positive number.", "game": public_state(game)}), 400

    if guess < settings["min"] or guess > settings["max"]:
        msg = f"Try a number between {settings['min']} and {settings['max']}."
        return jsonify({"ok": False, "message": msg, "game": public_state(game)}), 400

    if game["finished"]:
        return jsonify({"ok": False, "message": "This round is finished. Start a new game.", "game": public_state(game)}), 400

    game["attempts_used"] += 1
    game["attempts_left"] -= 1

    if guess == game["secret"]:
        game["finished"] = True
        game["won"] = True
        word = attempt_word(game["attempts_used"])
        message = f"You guessed {guess} correctly in {game['attempts_used']} {word}."
    elif game["attempts_left"] == 0:
        game["finished"] = True
        message = f"You ran out of attempts. The number was {game['secret']}."
    elif guess > game["secret"]:
        gap = abs(guess - game["secret"])
        hint = "Very close." if gap <= 5 else "Aim lower."
        message = f"{guess} is too high. {hint}"
    else:
        gap = abs(guess - game["secret"])
        hint = "Very close." if gap <= 5 else "Aim higher."
        message = f"{guess} is too low. {hint}"

    session["game"] = game

    return jsonify(
        {
            "ok": True,
            "message": message,
            "guess": guess,
            "game": public_state(game),
            "result": {
                "won": game["won"],
                "finished": game["finished"],
                "secret": game["secret"] if game["finished"] else None,
            },
        }
    )


if __name__ == "__main__":
    app.run(debug=True)
