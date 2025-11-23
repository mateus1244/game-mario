// Pré-carrega a imagem de game over
const preloadImage = new Image();
preloadImage.src = './images/game-over.png';

const mario = document.querySelector('.mario');
const pipe = document.querySelector('.pipe');
const scoreboard = document.getElementById('score');
const highscoreboard = document.getElementById('highscore');
const restartBtn = document.getElementById('restartBtn');

let score = 0;
let highscore = 0;
let loop = null;

// Preload dos sons
const jumpSound = new Audio('./images/pulo.mp3');
const gameOverSound = new Audio('./images/gameover.mp3'); // novo som de gameover

function initGame() {
  score = 0;
  scoreboard.textContent = score;
  mario.src = './images/mario.gif';
  mario.classList.remove('dead');
  mario.style.width = '150px';
  mario.style.marginLeft = '0';
  pipe.style.animation = 'none';
  pipe.style.left = '';
  pipe.style.right = '-80px';
  mario.style.animation = '';
  mario.style.bottom = '0';
}

function saveHighscore(newScore) {
  if (newScore > highscore) {
    highscore = newScore;
    localStorage.setItem('highscore', highscore);
    highscoreboard.textContent = highscore;
  }
}

function loadHighscore() {
  const storedHighscore = localStorage.getItem('highscore');
  highscore = storedHighscore ? parseInt(storedHighscore) : 0;
  highscoreboard.textContent = highscore;
}

async function fetchHighscore() {
  try {
    const res = await fetch('http://localhost:3000/highscore');
    const data = await res.json();
    if (data && data.score) {
      highscore = data.score;
      highscoreboard.textContent = highscore;
      localStorage.setItem('highscore', highscore);
    }
  } catch (err) {
    console.log('Erro ao buscar maior pontuação', err);
  }
}

const saveScore = async (playerName, score) => {
  try {
    await fetch('http://localhost:3000/save-score', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerName, score }),
    });
  } catch (err) {
    console.log('Erro ao salvar pontuação', err);
  }
};

const jump = () => {
  mario.classList.add('jump');
  jumpSound.currentTime = 0;
  jumpSound.play();
  setTimeout(() => {
    mario.classList.remove('jump');
  }, 500);
};

const startGame = () => {
  score = 0;
  scoreboard.textContent = score;
  mario.src = './images/mario.gif';
  mario.classList.remove('dead');
  mario.style.width = '150px';
  mario.style.marginLeft = '0';

  pipe.style.animation = 'pipe-animation 1.5s infinite linear';
  pipe.style.left = '';
  pipe.style.right = '-80px';
  mario.style.animation = '';
  mario.style.bottom = '0';

  if (loop) clearInterval(loop);

  loop = setInterval(() => {
    const pipePosition = pipe.offsetLeft;
    const marioPosition = +window.getComputedStyle(mario).bottom.replace('px', '');

    if (pipePosition > 120) {
      score++;
      scoreboard.textContent = score;
      saveHighscore(score);
    }

    if (pipePosition < 150 && pipePosition > 0 && marioPosition < 80) {
      pipe.style.animation = 'none';
      pipe.style.left = `${pipePosition}px`;
      mario.style.animation = 'none';
      mario.style.bottom = `${marioPosition}px`;
      mario.src = './images/game-over.png';
      mario.classList.add('dead');
      mario.style.width = '75px';
      mario.style.marginLeft = '50px';
      clearInterval(loop);
      saveScore('Jogador1', score);

      // Toca som de game over aqui
      gameOverSound.currentTime = 0;
      gameOverSound.play();
    }
  }, 100);
};

document.addEventListener('keydown', (event) => {
  if (event.key === ' ') {
    jump();
  }
  if (event.key.toLowerCase() === 'p') {
    startGame();
  }
});

restartBtn.removeEventListener('click', startGame);
restartBtn.style.display = 'none';

loadHighscore();
// fetchHighscore(); // Se usar servidor, pode ativar
initGame();