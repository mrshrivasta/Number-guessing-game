const guessForm = document.querySelector("#guessForm");
const guessInput = document.querySelector("#guessInput");
const feedback = document.querySelector("#feedback");
const rangeNote = document.querySelector("#rangeNote");
const attemptsLeft = document.querySelector("#attemptsLeft");
const attemptsUsed = document.querySelector("#attemptsUsed");
const restartBtn = document.querySelector("#restartBtn");
const copyBtn = document.querySelector("#copyBtn");
const historyList = document.querySelector("#historyList");
const clearHistoryBtn = document.querySelector("#clearHistoryBtn");
const themeToggle = document.querySelector("#themeToggle");
const statusDot = document.querySelector("#statusDot");
const modeButtons = Array.from(document.querySelectorAll(".mode-btn"));

const messages = ["Starting game...", "Generating number...", "Checking guess...", "Preparing next round..."];
const ranges = {
    easy: { min: 1, max: 50, attempts: 8 },
    medium: { min: 1, max: 100, attempts: 10 },
    hard: { min: 1, max: 500, attempts: 12 }
};

let currentMode = "medium";
let lastShareText = "";

function setLoading(text) {
    document.body.classList.add("checking");
    statusDot.className = "dot loading";
    feedback.textContent = text || messages[Math.floor(Math.random() * messages.length)];
}

function stopLoading(kind) {
    document.body.classList.remove("checking");
    statusDot.className = `dot ${kind || ""}`.trim();
}

function updateGame(state) {
    attemptsLeft.textContent = state.attemptsLeft;
    attemptsUsed.textContent = state.attemptsUsed;
    rangeNote.textContent = `Start with a number between ${state.min} and ${state.max}.`;
    guessInput.placeholder = `Try ${Math.ceil((state.min + state.max) / 2)}`;
}

async function startGame(mode) {
    currentMode = mode || currentMode;
    setLoading("Starting game...");
    copyBtn.disabled = true;
    lastShareText = "";

    const res = await fetch("/api/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ difficulty: currentMode })
    });
    const data = await res.json();

    updateGame(data.game);
    feedback.textContent = "No guesses yet.";
    guessInput.value = "";
    guessInput.disabled = false;
    document.querySelector("#guessBtn").disabled = false;
    stopLoading("");
}

async function submitGuess(event) {
    event.preventDefault();
    const guess = guessInput.value.trim();
    setLoading("Checking guess...");

    let data;
    let res;
    try {
        res = await fetch("/api/guess", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ guess })
        });
        data = await res.json();
    } catch (err) {
        feedback.textContent = "Could not reach the Flask server.";
        stopLoading("bad");
        return;
    }

    updateGame(data.game);
    feedback.textContent = data.message;

    if (!res.ok) {
        stopLoading("bad");
        return;
    }

    guessInput.value = "";
    stopLoading(data.game.won ? "good" : "");

    if (data.game.finished) {
        finishRound(data.game);
    }
}

function finishRound(game) {
    guessInput.disabled = true;
    document.querySelector("#guessBtn").disabled = true;
    copyBtn.disabled = false;
    const attemptWord = game.attemptsUsed === 1 ? "attempt" : "attempts";
    lastShareText = game.won
        ? `I guessed the number in ${game.attemptsUsed} ${attemptWord}.`
        : `I ran out of attempts on ${game.difficultyLabel} mode.`;

    saveHistory({
        difficulty: game.difficultyLabel,
        attempts: game.attemptsUsed,
        result: game.won ? "win" : "loss",
        timestamp: new Date().toISOString()
    });
}

function getHistory() {
    try {
        return JSON.parse(localStorage.getItem("numberGameHistory")) || [];
    } catch (err) {
        return [];
    }
}

function saveHistory(entry) {
    const saved = getHistory();
    saved.unshift(entry);
    localStorage.setItem("numberGameHistory", JSON.stringify(saved.slice(0, 8)));
    renderHistory();
}

function renderHistory() {
    const saved = getHistory();
    historyList.innerHTML = "";

    if (!saved.length) {
        const item = document.createElement("li");
        item.textContent = "No games saved yet.";
        historyList.appendChild(item);
        return;
    }

    saved.forEach((entry) => {
        const item = document.createElement("li");
        const time = new Date(entry.timestamp).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
        item.innerHTML = `<strong>${entry.result}</strong> · ${entry.difficulty} · ${entry.attempts} attempts · ${time}`;
        historyList.appendChild(item);
    });
}

function setModeButton(mode) {
    modeButtons.forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.mode === mode);
    });
}

modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
        setModeButton(btn.dataset.mode);
        startGame(btn.dataset.mode);
    });
});

restartBtn.addEventListener("click", () => startGame(currentMode));

guessForm.addEventListener("submit", submitGuess);

copyBtn.addEventListener("click", async () => {
    if (!lastShareText) return;
    await navigator.clipboard.writeText(lastShareText);
    const oldText = copyBtn.textContent;
    copyBtn.textContent = "Copied";
    setTimeout(() => {
        copyBtn.textContent = oldText;
    }, 900);
});

clearHistoryBtn.addEventListener("click", () => {
    localStorage.removeItem("numberGameHistory");
    renderHistory();
});

themeToggle.addEventListener("click", () => {
    const isLight = document.documentElement.classList.toggle("light");
    localStorage.setItem("numberGameTheme", isLight ? "light" : "dark");
    themeToggle.textContent = isLight ? "Dark" : "Light";
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && document.activeElement === guessInput) {
        guessForm.requestSubmit();
    }

    if (event.ctrlKey && event.key.toLowerCase() === "k") {
        event.preventDefault();
        guessInput.focus();
    }
});

function boot() {
    const theme = localStorage.getItem("numberGameTheme");
    if (theme === "light") {
        document.documentElement.classList.add("light");
        themeToggle.textContent = "Dark";
    }

    renderHistory();
    setModeButton(currentMode);
    updateGame({
        min: ranges.medium.min,
        max: ranges.medium.max,
        attemptsLeft: ranges.medium.attempts,
        attemptsUsed: 0
    });
}

boot();
