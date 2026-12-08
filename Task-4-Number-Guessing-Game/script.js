
"use strict";

// Game state
let secretNumber;
let attempts;
let gameOver;

// DOM elements
const guessForm = document.getElementById("guessForm");
const guessInput = document.getElementById("guessInput");
const guessButton = document.getElementById("guessButton");
const restartButton = document.getElementById("restartButton");
const message = document.getElementById("message");
const attemptsDisplay = document.getElementById("attempts");
const remainingDisplay = document.getElementById("remaining");

// Start or restart the game
function startNewGame() {
    secretNumber = Math.floor(Math.random() * 100) + 1;
    attempts = 0;
    gameOver = false;

    attemptsDisplay.textContent = attempts;
    remainingDisplay.textContent = "∞";

    guessInput.value = "";
    guessInput.disabled = false;
    guessButton.disabled = false;

    message.textContent = "Make your first guess to begin!";
    message.className = "message";

    guessInput.focus();
}

// Display feedback
function showMessage(text, type = "") {
    message.textContent = text;
    message.className = type ? `message ${type}` : "message";
}

// Handle user's guess
function handleGuess(event) {
    event.preventDefault();

    if (gameOver) return;

    const guess = Number(guessInput.value);

    // Validate input
    if (
        guessInput.value.trim() === "" ||
        !Number.isInteger(guess) ||
        guess < 1 ||
        guess > 100
    ) {
        showMessage("Please enter a whole number between 1 and 100.", "error");
        guessInput.focus();
        return;
    }

    attempts++;
    attemptsDisplay.textContent = attempts;

    if (guess === secretNumber) {
        gameOver = true;

        showMessage(
            `🎉 Congratulations! You guessed the number ${secretNumber} in ${attempts} ${attempts === 1 ? "attempt" : "attempts"}!`,
            "success"
        );

        guessInput.disabled = true;
        guessButton.disabled = true;
        return;
    }

    if (guess < secretNumber) {
        showMessage("📈 Too low! Try a higher number.");
    } else {
        showMessage("📉 Too high! Try a lower number.");
    }

    guessInput.value = "";
    guessInput.focus();
}

// Event listeners
guessForm.addEventListener("submit", handleGuess);
restartButton.addEventListener("click", startNewGame);

// Initialize game
startNewGame();
