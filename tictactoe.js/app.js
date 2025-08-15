const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const resetBtn = document.getElementById('resetBtn');
const confettiCanvas = document.getElementById('confetti');
const ctx = confettiCanvas.getContext('2d');

let board = Array(9).fill(null);
let currentPlayer = 'X';
let gameActive = true;
let confettiAnimationId = null;

// Render board UI
function renderBoard() {
    boardEl.innerHTML = '';
    board.forEach((cell, index) => {
        const cellEl = document.createElement('div');
        cellEl.classList.add('cell');
        cellEl.textContent = cell || '';
        cellEl.addEventListener('click', () => handleMove(index));
        boardEl.appendChild(cellEl);
    });
}

function handleMove(index) {
    if (board[index] || !gameActive) return;
    board[index] = currentPlayer;
    const winPattern = checkWinner();
    if (winPattern) {
        statusEl.textContent = `Player ${currentPlayer} wins! 🎉`;
        highlightWin(winPattern);
        boardEl.classList.add('board-rotate');
        startConfetti();
        gameActive = false;
    } else if (board.every(cell => cell)) {
        statusEl.textContent = "It's a draw! 🤝";
        gameActive = false;
    } else {
        currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
        statusEl.textContent = `Player ${currentPlayer}'s turn`;
    }
    renderBoard();
}

function checkWinner() {
    const winPatterns = [
        [0,1,2], [3,4,5], [6,7,8],
        [0,3,6], [1,4,7], [2,5,8],
        [0,4,8], [2,4,6]
    ];
    for (let pattern of winPatterns) {
        const [a, b, c] = pattern;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return pattern;
        }
    }
    return null;
}

function highlightWin(pattern) {
    const cells = document.querySelectorAll('.cell');
    pattern.forEach(i => {
        cells[i].classList.add('win');
    });
}

// Confetti
let confettiParticles = [];
function startConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
    confettiParticles = Array.from({ length: 150 }, () => ({
        x: Math.random() * confettiCanvas.width,
        y: Math.random() * confettiCanvas.height - confettiCanvas.height,
        r: Math.random() * 6 + 4,
        d: Math.random() * 0.5 + 0.5,
        color: `hsl(${Math.random() * 360}, 100%, 50%)`,
        tilt: Math.random() * 10 - 10
    }));
    confettiAnimationId = requestAnimationFrame(updateConfetti);
}

function updateConfetti() {
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiParticles.forEach(p => {
        ctx.beginPath();
        ctx.fillStyle = p.color;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2, true);
        ctx.fill();
    });
    confettiParticles.forEach(p => {
        p.y += p.d * 7;
        p.x += Math.sin(p.tilt / 10);
        p.tilt += 0.5;
        if (p.y > confettiCanvas.height) {
            p.y = -10;
            p.x = Math.random() * confettiCanvas.width;
        }
    });
    confettiAnimationId = requestAnimationFrame(updateConfetti);
}

function stopConfetti() {
    if (confettiAnimationId) {
        cancelAnimationFrame(confettiAnimationId);
        confettiAnimationId = null;
    }
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
}

function resetGame() {
    stopConfetti();
    board = Array(9).fill(null);
    currentPlayer = 'X';
    gameActive = true;
    statusEl.textContent = "Player X's turn";
    document.querySelectorAll('.cell').forEach(cell => cell.classList.remove('win'));
    boardEl.classList.remove('board-rotate');
    renderBoard();
}

resetBtn.addEventListener('click', resetGame);

renderBoard();
