// Pong Game
// F.Demonie - 16/12/26

// Get the canvas and context
let canvas = document.getElementById("pongCanvas");
let ctx = canvas.getContext("2d");

// Get the score per player and corresponding messages
let score1 = document.getElementById("score1");
let score2 = document.getElementById("score2");
let message = document.getElementById("message");

// Define a restart button and let it handle the event
let restartButton = document.getElementById("restartButton");
restartButton.addEventListener("click", restartGame);

// This to restart / end a game
let animationId = null;

// This to remember the key pressed
let keys = {
    q: false,
    w: false,
    ArrowUp: false,
    ArrowDown: false
};

// Set the canvas dimensions
canvas.width = window.innerWidth * 0.9;
canvas.height = window.innerHeight * 0.6;

let canvasWidth = canvas.width;
let canvasHeight = canvas.height;

// Initialize the scores
let player1Score = 0;
let player2Score = 0;
let winnerScore = 10;

// Define the paddles and ball startposition
let paddleHeight = canvasHeight / 5;
let paddleWith = 40;
let player1 = { x: 10, y: 100, width: paddleWith, height: paddleHeight};
let player2 = { x: canvasWidth - paddleWith - 10, y: 100, width: paddleWith, height: paddleHeight};
let ball = { x: canvasWidth / 2, y: canvasHeight / 2, radius: 20 };

// Define the speed of the ball
let ballSpeedX = ball.radius / 2;
let ballSpeedY = ball.radius / 2;
let ball_dx = ballSpeedX;
let ball_dy = ballSpeedY;

// Define accelaration to increase game difficulty
const ballAcceleration = 1.05;
const maxBallSpeed = 18;

// Set max bounce angle at 60°
const maxBounceAngle = Math.PI / 3;

// Define the speed of the paddles
let paddleSpeed = canvasHeight / 100;

// Audio content
let audioContext = null;
let soundEnabled = true;

let soundButton = document.getElementById("soundButton");
soundButton.addEventListener("click", function () {

    soundEnabled = !soundEnabled;

    if (soundEnabled) {
        soundButton.textContent = "🔊 Geluid aan";
    } else {
        soundButton.textContent = "🔇 Geluid uit";
    }

});

function initAudio() {

    if (audioContext === null) {
        audioContext = new AudioContext();
    }

    if (audioContext.state === "suspended") {
        audioContext.resume();
    }
}
// The moment a player hits a key, audio will be enabled
document.addEventListener("keydown", initAudio);
document.addEventListener("click", initAudio);

// Game loop
function gameLoop() {
    updatePaddlePositions();
    updateBallPosition();

    drawGame(
        player1,
        player2,
        ball,
        player1Score,
        player2Score
    );

    if (player1Score < winnerScore &&
        player2Score < winnerScore) {

        animationId = requestAnimationFrame(gameLoop);
    } else {
        animationId = null;
        endGame();
    }
}

// End the game
function endGame() {

    if (player1Score > player2Score) {
        message.textContent = "🏆 Player 1 won!";
        message.style.color = "#38bdf8";
    } else {
        message.textContent = "🏆 Player 2 won!";
        message.style.color = "#f97316";
    }
    playWinnerSound();
    restartButton.textContent = "↻ Opnieuw spelen";
}

// restart the game
function restartGame() {

    // Stop the current game loop
    if (animationId !== null) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }

    // Reset the scores
    player1Score = 0;
    player2Score = 0;

    // Reset the paddle positions
    player1.y = (canvasHeight - paddleHeight) / 2;
    player2.y = (canvasHeight - paddleHeight) / 2;

    // Reset the ball & Keys
    resetBall();
    resetKeys();

    // Clear the winner message
    message.textContent = "";

    // Update the scoreboard
    drawScore(player1Score, player2Score);

    // Restart the game loop
    gameLoop();
}

// Handle player input
document.addEventListener("keydown", function (event) {
    if (event.key in keys) {
        keys[event.key] = true;
        event.preventDefault();
    }
});

document.addEventListener("keyup", function (event) {
    if (event.key in keys) {
        keys[event.key] = false;
        event.preventDefault();
    }
});

function resetKeys() {
    for (let key in keys) {
        keys[key] = false;
    }
}
window.addEventListener("blur", resetKeys);

function updatePaddlePositions() {
    // Move player 1
    if (keys.q) {
        player1.y -= paddleSpeed;
    }

    if (keys.w) {
        player1.y += paddleSpeed;
    }

    // Move player 2
    if (keys.ArrowUp) {
        player2.y -= paddleSpeed;
    }

    if (keys.ArrowDown) {
        player2.y += paddleSpeed;
    }

    // Keep player 1 inside the playing field
    player1.y = Math.max(0, player1.y);

    player1.y = Math.min(
        canvasHeight - player1.height,
        player1.y
    );

    // Keep player 2 inside the playing field
    player2.y = Math.max(0, player2.y);

    player2.y = Math.min(
        canvasHeight - player2.height,
        player2.y
    );
}

function updateBallPosition() {

  ball.x += ball_dx;
  ball.y += ball_dy;

  // Collision with top wall
  if (ball.y - ball.radius < 0) {
      ball_dy = Math.abs(ball_dy);
      ball.y = ball.radius;

      playWallSound();
  }

  // Collision with bottom wall
  if (ball.y + ball.radius > canvasHeight) {
      ball_dy = -Math.abs(ball_dy);
      ball.y = canvasHeight - ball.radius;

      playWallSound();
  }

  // Collision with player 1
  if (
      ball_dx < 0 &&
      ball.x - ball.radius <= player1.x + player1.width &&
      ball.x + ball.radius >= player1.x &&
      ball.y + ball.radius >= player1.y &&
      ball.y - ball.radius <= player1.y + player1.height
  ) {
      bounceBall(player1, 1);
      ball.x = player1.x + player1.width + ball.radius;

      playPaddleSound();
  }

  // Collision with player 2
  if (
      ball_dx > 0 &&
      ball.x + ball.radius >= player2.x &&
      ball.x - ball.radius <= player2.x + player2.width &&
      ball.y + ball.radius >= player2.y &&
      ball.y - ball.radius <= player2.y + player2.height
  ) {
      bounceBall(player2, -1);
      ball.x = player2.x - ball.radius;

      playPaddleSound();
  }

  // Check for scoring
  if (ball.x - ball.radius < 0) {
      player2Score++;

      if (player2Score < winnerScore) {
          playScoreSound();
      }

      resetBall();
  } else if (ball.x + ball.radius > canvasWidth) {
      player1Score++;

      if (player1Score < winnerScore) {
          playScoreSound();
      }
      resetBall();
  }
}

// Bouncing the ball depending the position it hits the paddle
function bounceBall(paddle, direction) {

    // Calculate the center of the paddle
    let paddleCenter = paddle.y + paddle.height / 2;

    // Calculate the relative impact position
    let relativePosition = 
        (ball.y - paddleCenter) / (paddle.height / 2);

    // Limit the relative position between -1 and +1
    relativePosition = Math.max(-1,
                       Math.min(1, relativePosition));

    // Calculate the bounce angle
    let bounceAngle = relativePosition * maxBounceAngle;

    // Calculate the current total ball speed with pythagoras
    // and incresae speed
    let speed = Math.hypot(ball_dx, ball_dy);

    speed = Math.min(
        speed * ballAcceleration,
        maxBallSpeed
    );
    // Calculate the new horizontal and vertical speed
    ball_dx = direction * speed * Math.cos(bounceAngle);
    ball_dy = speed * Math.sin(bounceAngle);
}

function drawPaddle(x, y, width, height, color) {

    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
}

function drawBall(x, y, radius) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = "white";
  ctx.fill();
  ctx.closePath();
}

// Draw the playing flield
function drawPlayingField() {

    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 2;

    // Draw dashed center line
    ctx.setLineDash([10, 10]);

    ctx.beginPath();
    ctx.moveTo(canvasWidth / 2, 0);
    ctx.lineTo(canvasWidth / 2, canvasHeight);
    ctx.stroke();

    // Reset dashed line
    ctx.setLineDash([]);

    // Draw center circle
    ctx.beginPath();

    ctx.arc(
        canvasWidth / 2,
        canvasHeight / 2,
        canvasHeight / 7,
        0,
        Math.PI * 2
    );

    ctx.stroke();
}

function resetBall() {
  ball.x = canvasWidth / 2;
  ball.y = canvasHeight / 2;
  ball_dx = ballSpeedX * (Math.random() > 0.5 ? 1 : -1);
  ball_dy = ballSpeedY * (Math.random() > 0.5 ? 1 : -1);
}

function drawScore(player1Score, player2Score) {
    score1.textContent = player1Score;
    score2.textContent = player2Score;
}

function clearCanvas() {
    ctx.fillStyle = "#020617";
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
}

function drawGame(player1, player2, ball,
                  player1Score, player2Score) {

    clearCanvas();

    drawPlayingField();

    drawPaddle( // Paddle 1
        player1.x,
        player1.y,
        player1.width,
        player1.height,
        "#38bdf8"
    );

    drawPaddle( // Paddle 2
        player2.x,
        player2.y,
        player2.width,
        player2.height,
        "#f97316"
    );

    drawBall(ball.x, ball.y, ball.radius);

    drawScore(player1Score, player2Score);
}

// Play sound function
function playSound(frequency, duration,
                   type = "square", delay = 0) {

    if (!soundEnabled ||
         audioContext === null ||
         audioContext.state !== "running") {
    return;
}

    // De oscillator genereert het elektrische audiosignaal, 
    // de GainNode bepaalt de amplitude en dus het volume, 
    // en de destination stuurt het geluid naar de luidsprekers.

    let oscillator = audioContext.createOscillator();
    let gainNode = audioContext.createGain();

    let startTime = audioContext.currentTime + delay;

    // Configure the oscillator
    oscillator.type = type;
    oscillator.frequency.value = frequency;

    // Configure the volume
    gainNode.gain.setValueAtTime(0.1, startTime);

    gainNode.gain.exponentialRampToValueAtTime(
        0.001,
        startTime + duration
    );

    // Connect the audio components
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    // Play the sound
    oscillator.start(startTime);
    oscillator.stop(startTime + duration);
}

// Verschillende geluidsfunctie afhankleijk van de spel situatie
function playPaddleSound() {
    playSound(600, 0.08, "square");
}

function playWallSound() {
    playSound(300, 0.05, "square");
}

function playScoreSound() {
    playSound(150, 0.25, "triangle");
}

function playWinnerSound() {
    playSound(523, 0.18, "triangle", 0);
    playSound(659, 0.18, "triangle", 0.15);
    playSound(784, 0.18, "triangle", 0.30);
    playSound(1047, 0.18, "triangle", 0.45);
}

// Start the game loop
restartGame();


