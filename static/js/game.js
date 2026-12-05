
const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");
const resultText = document.getElementById("result");

let board = Array(9).fill("");
let currentPlayer = "X";
let gameOver = false;
let scores = { X: 0, O: 0 };

function updateScoreboard() {
    document.getElementById("scoreX").textContent = scores.X;
    document.getElementById("scoreO").textContent = scores.O;

    document.getElementById("playerX")
        .classList.toggle("active", currentPlayer === "X" && !gameOver);

    document.getElementById("playerO")
        .classList.toggle("active", currentPlayer === "O" && !gameOver);
}

function updateStatus(message) {
    statusText.innerHTML =
        '<span class="status-dot"></span>' + message;
}

async function checkWinner() {
    try {
        const response = await fetch("/api/check", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ board })
        });

        if (!response.ok) {
            throw new Error("Unable to check game result");
        }

        return await response.json();
    } catch (error) {
        console.error(error);
        updateStatus("Unable to connect to game server");
        return null;
    }
}

async function handleMove(index) {
    if (gameOver || board[index] !== "") return;

    board[index] = currentPlayer;

    cells[index].textContent = currentPlayer;
    cells[index].classList.add(currentPlayer.toLowerCase());
    cells[index].disabled = true;

    const result = await checkWinner();

    if (!result) return;

    if (result.winner) {
        gameOver = true;
        scores[result.winner]++;

        result.winning_cells.forEach(index => {
            cells[index].classList.add("winner");
        });

        resultText.textContent = `🏆 PLAYER ${result.winner} WINS!`;
        updateStatus("Victory! Game completed.");
        cells.forEach(cell => cell.disabled = true);

    } else if (result.draw) {
        gameOver = true;
        resultText.textContent = "🤝 IT'S A DRAW!";
        updateStatus("Game ended in a draw.");
    } else {
        currentPlayer = currentPlayer === "X" ? "O" : "X";
        updateStatus(`Player ${currentPlayer}'s turn`);
    }

    updateScoreboard();
}

function newGame() {
    board = Array(9).fill("");
    currentPlayer = "X";
    gameOver = false;

    cells.forEach(cell => {
        cell.textContent = "";
        cell.disabled = false;
        cell.className = "cell";
    });

    resultText.textContent = "";
    updateStatus("Player X's turn");
    updateScoreboard();
}

function resetScores() {
    scores = { X: 0, O: 0 };
    newGame();
}

cells.forEach(cell => {
    cell.addEventListener("click", () => {
        handleMove(Number(cell.dataset.index));
    });
});

document.getElementById("reset")
    .addEventListener("click", newGame);

document.getElementById("clear")
    .addEventListener("click", resetScores);

updateScoreboard();
