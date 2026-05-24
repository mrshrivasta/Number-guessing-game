# Number Guessing Game

A small developer-made Flask game. It is intentionally plain: dark slate colors, simple forms, local browser history, and no frontend framework.

## Features

- Random number generation on the Flask server
- Easy, Medium, and Hard difficulty modes
- Guess validation with friendly error messages
- Attempts left and attempts used counters
- Hints for high, low, and close guesses
- Win and game-over messages
- Restart game button
- Browser-only history with `localStorage`
- Copy game result button
- Enter key submits a guess
- `Ctrl+K` focuses the input
- Dark/light toggle
- Small loading micro-interactions
- Mobile responsive layout

## Screenshots

Add screenshots here after running the app:

- `screenshots/dark-mode.png`
- `screenshots/light-mode.png`
- `screenshots/mobile.png`

## Requirements

- Python 3.10+
- Flask

Install dependencies:

```bash
pip install -r requirements.txt
```

## Local Setup

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

Open:

```text
http://127.0.0.1:5000
```

## Deployment

For a simple Python host:

```bash
pip install -r requirements.txt
set SECRET_KEY=change-this-before-deploy
flask --app app run --host 0.0.0.0 --port 5000
```

For production, use a WSGI server such as Gunicorn on Linux:

```bash
pip install gunicorn
SECRET_KEY=change-this-before-deploy gunicorn app:app
```

## How It Works

The server generates a random number within the selected difficulty range. The game compares your guess and provides hints.

```python
import random

secret = random.randint(1, 100)

if guess == secret:
    print("Correct")
```

## Difficulty Modes

| Mode | Range | Attempts |
| --- | --- | --- |
| Easy | 1-50 | 8 |
| Medium | 1-100 | 10 |
| Hard | 1-500 | 12 |

## FAQ

**How does the random number work?**  
Python uses `random.randint()` to create a secret number inside the selected difficulty range.

**Is the number regenerated every game?**  
Yes. Restarting or changing difficulty creates a new number.

**Why are attempts limited?**  
Attempts make each round short and give the hints a purpose.

**Does the browser save history online?**  
No. History is stored locally in this browser only with `localStorage`.

**Can I play on mobile?**  
Yes. The layout is responsive and the input is usable on small screens.

## Hardcore Testing Section

### Easy Mode Tests

Range: 1-50

Secret example: 25

Input:

```text
10
```

Expected:

```text
10 is too low.
```

Input:

```text
40
```

Expected:

```text
40 is too high.
```

Input:

```text
25
```

Expected:

```text
Correct guess message
```

### Medium Mode Tests

Range: 1-100

Test guesses:

```text
1
50
75
99
```

Expected:

```text
Hints work correctly
```

### Hard Mode Stress Tests

Range: 1-500

Rapid guesses:

```text
100
200
300
400
450
```

Expected:

- No UI lag
- Attempts update correctly

### Invalid Input Testing

Input:

```text
-5
```

Expected:

```text
Enter a valid positive number.
```

Input:

```text
4.5
```

Expected:

```text
Whole numbers only.
```

Input:

```text
hello
```

Expected:

```text
Enter a number.
```

Input:

```text
(empty)
```

Expected:

```text
Please enter a guess.
```

### Attempt Counter Testing

Expected:

- Attempts decrease properly after every valid guess.
- Invalid inputs should not reduce attempts.

### Restart Game Testing

Expected:

- New random number generated
- Attempts reset
- History preserved

### Copy Result Testing

Expected copy text:

```text
I guessed the number in 6 attempts.
```

### History Testing

Expected stored fields:

- Difficulty
- Attempts
- Win/loss
- Timestamp

Stored locally only.

### Mobile Testing

Expected:

- Input usable on small screens
- Buttons aligned naturally
- No overflow issues

### Keyboard Testing

Enter:

```text
submits guess
```

Ctrl+K:

```text
focuses input
```

### Human-style Empty State

```text
No guesses yet.
```

```text
Start with a number between 1 and 100.
```

### Loading Text Ideas

- Starting game...
- Generating number...
- Checking guess...
- Preparing next round...

## Author

Built by Karanam Shrivasta

- GitHub: <https://github.com/mrshrivasta>
- LinkedIn: <https://www.linkedin.com/in/karanam-shrivasta/>
