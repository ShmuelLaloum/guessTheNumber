const nameScreen = document.getElementById('nameScreen');
const difficultyScreen = document.getElementById('difficultyScreen');
const gameScreen = document.getElementById('gameScreen');
const scoresScreen = document.getElementById('scoresScreen');

const playerNameInput = document.getElementById('playerNameInput');
const startNameBtn = document.getElementById('startNameBtn');

const easyBtn = document.getElementById('easyBtn');
const medBtn = document.getElementById('medBtn');
const hardBtn = document.getElementById('hardBtn');

const selectedDifficulty = document.getElementById('selectedDifficulty');
const guessInput = document.getElementById('guessInput');
const guessBtn = document.getElementById('guessBtn');
const feedback = document.getElementById('feedback');
const attemptsLeftDisplay = document.getElementById('attemptsLeft');

const newGameBtn = document.getElementById('newGameBtn');
const resetPlayerScoresBtn = document.getElementById('resetPlayerScoresBtn');

const scoresList = document.getElementById('scoresList');
const backBtn = document.getElementById('backBtn');

let playerName = '';
let targetNumber = 0;
let maxGuesses = 0;
let attempts = 0;
let currentDifficulty = '';

function showScreen(screen) {
    nameScreen.style.display = 'none';
    difficultyScreen.style.display = 'none';
    gameScreen.style.display = 'none';
    scoresScreen.style.display = 'none';

    screen.style.display = 'block';
}

function getRandomNumber(max) {
    return Math.floor(Math.random() * max) + 1;
}

function updateAttemptsDisplay() {
    attemptsLeftDisplay.textContent = `ניסיונות שנותרו: ${maxGuesses - attempts}`;
}

function saveScore(name, difficulty, attempts, maxAttempts) {
    let allScores = JSON.parse(localStorage.getItem('allScores')) || {};
    if (!allScores[name]) allScores[name] = [];

    const dateStr = new Date().toLocaleString();
    allScores[name].push({ difficulty, attempts, maxAttempts, date: dateStr });

    localStorage.setItem('allScores', JSON.stringify(allScores));
}

function showScores() {
    let allScores = JSON.parse(localStorage.getItem('allScores')) || {};
    scoresList.innerHTML = '';

    if (!allScores[playerName] || allScores[playerName].length === 0) {
        scoresList.innerHTML = '<li>אין שיאים לשחקן זה</li>';
        return;
    }

    allScores[playerName].forEach(score => {
        const li = document.createElement('li');
        li.textContent = `${score.date} - ${score.difficulty} - ניסיונות: ${score.attempts}/${score.maxAttempts}`;
        scoresList.appendChild(li);
    });
}

newGameBtn.addEventListener('click', () => {
    targetNumber = 0;
    maxGuesses = 0;
    attempts = 0;
    currentDifficulty = '';
    guessInput.value = '';
    feedback.textContent = '';
    attemptsLeftDisplay.textContent = '';
    playerNameInput.value = '';
    playerName = '';

    showScreen(nameScreen);

    newGameBtn.style.display = 'none';
});

resetPlayerScoresBtn.addEventListener('click', () => {
    if (!playerName) return alert('אין שחקן נבחר');

    let allScores = JSON.parse(localStorage.getItem('allScores')) || {};
    if (allScores[playerName]) {
        allScores[playerName] = [];
        localStorage.setItem('allScores', JSON.stringify(allScores));
        alert(`השיאים של ${playerName} נמחקו.`);
        showScores();
    }
});

startNameBtn.addEventListener('click', () => {
    const name = playerNameInput.value.trim();
    if (!name) return alert('אנא הזן שם תקין');

    playerName = name;

    let allScores = JSON.parse(localStorage.getItem('allScores')) || {};
    if (!allScores[playerName]) allScores[playerName] = [];
    localStorage.setItem('allScores', JSON.stringify(allScores));

    showScreen(difficultyScreen);
});

easyBtn.addEventListener('click', () => setDifficulty('קל'));
medBtn.addEventListener('click', () => setDifficulty('בינוני'));
hardBtn.addEventListener('click', () => setDifficulty('קשה'));

function setDifficulty(level) {
    currentDifficulty = level;
    showScreen(gameScreen);

    if (level === 'קל') {
        targetNumber = getRandomNumber(10);
        maxGuesses = 5;
        selectedDifficulty.textContent = "משחק קל התחיל! המספר בין 1 ל-10";
    } else if (level === 'בינוני') {
        targetNumber = getRandomNumber(50);
        maxGuesses = 7;
        selectedDifficulty.textContent = "משחק בינוני התחיל! המספר בין 1 ל-50";
    } else if (level === 'קשה') {
        targetNumber = getRandomNumber(100);
        maxGuesses = 10;
        selectedDifficulty.textContent = "משחק קשה התחיל! המספר בין 1 ל-100";
    }

    attempts = 0;
    updateAttemptsDisplay();
    guessBtn.disabled = false;
    guessInput.value = '';
    guessInput.focus();
}

function showToast(message, color = "#333") {
    Toastify({
        text: message,
        duration: 2500,
        gravity: "top",
        position: "center",
        backgroundColor: color,
        close: false,
        stopOnFocus: true
    }).showToast();
}



guessBtn.addEventListener('click', () => {
    const guess = Number(guessInput.value);

    if (!guess) return alert('אנא הזן מספר');

    // בדיקת טווח
let maxRange = 0;
if (currentDifficulty === 'קל') maxRange = 10;
if (currentDifficulty === 'בינוני') maxRange = 50;
if (currentDifficulty === 'קשה') maxRange = 100;

if (guess < 1 || guess > maxRange) {
    showToast(`המספר חייב להיות בין 1 ל-${maxRange}`, "#e63946");
    guessInput.value = "";
    return; // לא סופרים ניסיון
}

    attempts++;

   if (guess === targetNumber) {
    feedback.textContent = `נכון! המספר הוא ${targetNumber}. ניצחת!`;
    guessBtn.disabled = true;
    saveScore(playerName, currentDifficulty, attempts, maxGuesses);
    newGameBtn.style.display = 'inline-block';
    showScores();

    showToast("🎉 ניצחת! כל הכבוד!", "#2a9d8f");

    return;
    } else if (guess < targetNumber) {
        feedback.textContent = "המספר גבוה יותר!";
    } else {
        feedback.textContent = "המספר נמוך יותר!";
    }

    if (attempts >= maxGuesses && guess !== targetNumber) {
    feedback.textContent = `הפסדת! המספר היה ${targetNumber}.`;
    guessBtn.disabled = true;
    newGameBtn.style.display = 'inline-block';

    showToast("❌ הפסדת! נסה שוב...", "#d90429");

    return;
}



    updateAttemptsDisplay();
    guessInput.value = '';
    guessInput.focus();
});

backBtn.addEventListener('click', () => {
    showScreen(gameScreen);
});
