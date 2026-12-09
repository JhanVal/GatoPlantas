const cells = document.querySelectorAll(".cell");

const turnText = document.getElementById("turn");

const restartBtn = document.getElementById("restart");

const modal = document.getElementById("quizModal");
const questionText = document.getElementById("questionText");
const answersDiv = document.getElementById("answers");
const closeModal = document.getElementById("closeModal");

const winnerModal = document.getElementById("winnerModal");
const winnerTitle = document.getElementById("winnerTitle");
const winnerMessage = document.getElementById("winnerMessage");
const playAgainBtn = document.getElementById("playAgainBtn");

const scoreXElement = document.getElementById("scoreX");
const scoreOElement = document.getElementById("scoreO");
const roundInfoElement = document.getElementById("roundInfo");
const targetGoalElement = document.getElementById("targetGoal");

let currentPlayer = "X";
let selectedCell = null;
let currentQuestion = null;
let isProcessingAnswer = false;

let scoreX = 0;
let scoreO = 0;
let currentRound = 1;
let seriesFinished = false;

const TARGET_WINS = 2; // Gana quien obtenga 2 juegos de un máximo de 3 rondas
const MAX_ROUNDS = 3;

const questions = [
    {
        question: "¿Qué planta es una flor con espinas?",
        answer: "Rosa",
        options: ["Rosa", "Girasol", "Cactus"]
    },
    {
        question: "¿Qué planta crece en el desierto?",
        answer: "Cactus",
        options: ["Rosa", "Girasol", "Cactus"]
    },
    {
        question: "¿Qué planta es amarilla y sigue al sol?",
        answer: "Girasol",
        options: ["Rosa", "Girasol", "Cactus"]
    },
    {
        question: "¿Qué planta se usa para preparar una infusión relajante?",
        answer: "Manzanilla",
        options: ["Manzanilla", "Romero", "Orégano"]
    },
    {
        question: "¿Qué planta aromática se usa frecuentemente en pizzas?",
        answer: "Orégano",
        options: ["Orégano", "Rosa", "Cactus"]
    },
    {
        question: "¿Qué planta tiene hojas parecidas a pequeñas agujas?",
        answer: "Romero",
        options: ["Romero", "Girasol", "Rosa"]
    },
    {
        question: "¿De qué planta se cosechan semillas para extraer aceite comestible?",
        answer: "Girasol",
        options: ["Girasol", "Manzanilla", "Romero"]
    },
    {
        question: "¿Qué planta tiene flores pequeñas de centro amarillo y pétalos blancos?",
        answer: "Manzanilla",
        options: ["Manzanilla", "Orégano", "Cactus"]
    },
    {
        question: "¿Qué planta tiene hojas grandes en forma de corazón o palma y se cultiva mucho en interior como costilla de Adán?",
        answer: "Monstera",
        options: ["Monstera", "Cactus", "Romero"]
    },
    {
        question: "¿Qué planta se conoce por su aroma dulce y suele usarse en postres y tés?",
        answer: "Hierbabuena",
        options: ["Hierbabuena", "Orégano", "Cactus"]
    },
    {
        question: "¿Qué planta suculenta es famosa por el gel calmante de sus hojas?",
        answer: "Aloe vera",
        options: ["Aloe vera", "Girasol", "Rosa"]
    },
    {
        question: "¿Cómo se le llama comúnmente a este cactus globoso con costillas y espinas muy usado en jardines?",
        answer: "Asiento de suegra",
        options: ["Asiento de suegra", "Romero", "Manzanilla"]
    }
];

const winningPatterns = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

if (targetGoalElement) {
    targetGoalElement.textContent = TARGET_WINS;
}

updateTurn();
updateScore();

/* ==========================
   EVENTOS DEL TABLERO
========================== */

cells.forEach(cell => {
    cell.addEventListener("click", () => {
        if (seriesFinished || isProcessingAnswer || cell.textContent !== "") {
            return;
        }

        selectedCell = cell;

        if (!currentQuestion) {
            currentQuestion = questions[Math.floor(Math.random() * questions.length)];
        }

        showQuestion(currentQuestion);
    });
});

/* ==========================
   PREGUNTAS
========================== */

function showQuestion(questionData) {
    isProcessingAnswer = false;
    closeModal.disabled = false;
    modal.style.display = "flex";
    questionText.textContent = questionData.question;
    answersDiv.innerHTML = "";

    questionData.options.forEach(option => {
        const button = document.createElement("button");
        button.classList.add("answer-btn");
        button.textContent = option;

        button.addEventListener("click", () => {
            if (isProcessingAnswer) {
                return;
            }
            answerQuestion(option, questionData.answer);
        });

        answersDiv.appendChild(button);
    });
}

function answerQuestion(selectedAnswer, correctAnswer) {
    isProcessingAnswer = true;
    closeModal.disabled = true;

    const buttons = answersDiv.querySelectorAll("button");
    buttons.forEach(btn => {
        btn.disabled = true;
    });

    if (selectedAnswer === correctAnswer) {
        modal.style.display = "none";
        currentQuestion = null;
        selectedCell.textContent = currentPlayer;
        selectedCell = null;
        isProcessingAnswer = false;

        if (checkWinner()) {
            registerRoundWinner(currentPlayer);
            return;
        }

        if (boardFull()) {
            handleRoundDraw();
            return;
        }

        changePlayer();
    } else {
        questionText.textContent = "❌ Respuesta incorrecta. Pierdes el turno.";
        setTimeout(() => {
            modal.style.display = "none";
            currentQuestion = null;
            selectedCell = null;
            isProcessingAnswer = false;
            changePlayer();
        }, 1200);
    }
}

/* ==========================
   JUGADORES Y MARCADOR
========================== */

function changePlayer() {
    currentPlayer = currentPlayer === "X" ? "O" : "X";
    updateTurn();
}

function updateTurn() {
    turnText.textContent = `Turno del jugador ${currentPlayer}`;
}

function updateScore() {
    scoreXElement.textContent = scoreX;
    scoreOElement.textContent = scoreO;

    if (roundInfoElement) {
        const shownRound = Math.min(currentRound, MAX_ROUNDS);
        roundInfoElement.textContent = `${shownRound} / ${MAX_ROUNDS}`;
    }
}

/* ==========================
   RONDAS Y GANADOR DE SERIE
========================== */

function registerRoundWinner(roundWinner) {
    if (roundWinner === "X") {
        scoreX++;
    } else {
        scoreO++;
    }

    updateScore();

    if (scoreX >= TARGET_WINS || scoreO >= TARGET_WINS) {
        showSeriesWinner(roundWinner);
        return;
    }

    if (currentRound >= MAX_ROUNDS) {
        finalizeSeriesAfterMaxRounds();
        return;
    }

    winnerTitle.textContent = `Jugador ${roundWinner} ganó la ronda ${currentRound}`;
    winnerMessage.textContent = `Marcador: X ${scoreX} - ${scoreO} O (Meta: ${TARGET_WINS} victorias)`;
    playAgainBtn.textContent = "Siguiente ronda";
    winnerModal.style.display = "flex";
}

function handleRoundDraw() {
    updateScore();

    if (currentRound >= MAX_ROUNDS) {
        finalizeSeriesAfterMaxRounds();
        return;
    }

    winnerTitle.textContent = `Empate en la ronda ${currentRound}`;
    winnerMessage.textContent = `Marcador: X ${scoreX} - ${scoreO} O. No hubo ganador en esta ronda.`;
    playAgainBtn.textContent = "Siguiente ronda";
    winnerModal.style.display = "flex";
}

function finalizeSeriesAfterMaxRounds() {
    seriesFinished = true;

    if (scoreX > scoreO) {
        winnerTitle.textContent = "🏆 ¡Jugador X campeón de la serie!";
        winnerMessage.textContent = `Se jugaron las ${MAX_ROUNDS} rondas. Resultado final: X ${scoreX} - ${scoreO} O`;
    } else if (scoreO > scoreX) {
        winnerTitle.textContent = "🏆 ¡Jugador O campeón de la serie!";
        winnerMessage.textContent = `Se jugaron las ${MAX_ROUNDS} rondas. Resultado final: X ${scoreX} - ${scoreO} O`;
    } else {
        winnerTitle.textContent = "🤝 ¡Serie empatada!";
        winnerMessage.textContent = `Se jugaron las ${MAX_ROUNDS} rondas. Resultado final: X ${scoreX} - ${scoreO} O`;
    }

    playAgainBtn.textContent = "Nueva serie";
    winnerModal.style.display = "flex";
}

function showSeriesWinner(champion) {
    seriesFinished = true;
    winnerTitle.textContent = `🏆 ¡Jugador ${champion} campeón!`;
    winnerMessage.textContent = `Ganó ${TARGET_WINS} de ${MAX_ROUNDS} rondas. Resultado final: X ${scoreX} - ${scoreO} O`;
    playAgainBtn.textContent = "Nueva serie";
    winnerModal.style.display = "flex";
}

/* ==========================
   TABLERO
========================== */

function checkWinner() {
    return winningPatterns.some(pattern => {
        const [a, b, c] = pattern;
        return (
            cells[a].textContent !== "" &&
            cells[a].textContent === cells[b].textContent &&
            cells[b].textContent === cells[c].textContent
        );
    });
}

function boardFull() {
    return [...cells].every(cell => cell.textContent !== "");
}

/* ==========================
   REINICIOS
========================== */

function clearBoard() {
    cells.forEach(cell => {
        cell.textContent = "";
    });

    selectedCell = null;
    currentQuestion = null;
    isProcessingAnswer = false;
    currentPlayer = "X";
    updateTurn();
    updateScore();
}

function resetSeries() {
    scoreX = 0;
    scoreO = 0;
    currentRound = 1;
    seriesFinished = false;

    clearBoard();
    winnerModal.style.display = "none";
}

restartBtn.addEventListener("click", () => {
    resetSeries();
});

playAgainBtn.addEventListener("click", () => {
    if (seriesFinished) {
        resetSeries();
    } else {
        currentRound++;
        clearBoard();
        winnerModal.style.display = "none";
    }
});

closeModal.addEventListener("click", () => {
    if (isProcessingAnswer) {
        return;
    }
    modal.style.display = "none";
    selectedCell = null;
});