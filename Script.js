// ================================
// ELEMENTS
// ================================

const game = document.getElementById("game");
const player = document.getElementById("player");

const scoreText = document.getElementById("score");
const coinsText = document.getElementById("coins");
const livesText = document.getElementById("lives");
const highScoreText = document.getElementById("highScore");
const levelText = document.getElementById("level");

const shieldStatus =
  document.getElementById("shieldStatus");

const menuCoins =
  document.getElementById("menuCoins");

const shipNames =
  document.getElementById("shipNames");

const unlockBtn =
  document.getElementById("unlockBtn");

const missionBox =
  document.getElementById("missionBox");

const achievementBox =
  document.getElementById("achievementBox");

const pauseBtn =
  document.getElementById("pauseBtn");


// ================================
// SOUND SYSTEM
// ================================

let audioContext = null;
let musicTimer = null;
let musicOn = false;


function initAudio() {

  try {

    if (!audioContext) {

      audioContext =
        new (
          window.AudioContext ||
          window.webkitAudioContext
        )();
    }


    if (
      audioContext.state === "suspended"
    ) {

      audioContext.resume();
    }

  } catch (e) {

    console.log(
      "Audio not supported"
    );
  }
}


function playTone(
  frequency,
  duration,
  type = "sine",
  volume = 0.06
) {

  if (!audioContext) {
    return;
  }


  try {

    const oscillator =
      audioContext.createOscillator();

    const gain =
      audioContext.createGain();


    oscillator.type =
      type;

    oscillator.frequency.value =
      frequency;


    gain.gain.setValueAtTime(
      volume,
      audioContext.currentTime
    );


    gain.gain.exponentialRampToValueAtTime(
      0.001,
      audioContext.currentTime +
      duration
    );


    oscillator.connect(gain);

    gain.connect(
      audioContext.destination
    );


    oscillator.start();


    oscillator.stop(
      audioContext.currentTime +
      duration
    );

  } catch (e) {}
}


function soundStart() {

  initAudio();

  playTone(
    440,
    0.12,
    "square",
    0.05
  );


  setTimeout(
    () =>
      playTone(
        660,
        0.16,
        "square",
        0.05
      ),
    100
  );
}


function soundCoin() {

  playTone(
    700,
    0.08,
    "sine",
    0.06
  );


  setTimeout(
    () =>
      playTone(
        1000,
        0.12,
        "sine",
        0.05
      ),
    70
  );
}


function soundShield() {

  playTone(
    350,
    0.12,
    "sine",
    0.05
  );


  setTimeout(
    () =>
      playTone(
        550,
        0.15,
        "sine",
        0.05
      ),
    100
  );


  setTimeout(
    () =>
      playTone(
        800,
        0.18,
        "sine",
        0.05
      ),
    200
  );
}


function soundHit() {

  playTone(
    120,
    0.25,
    "sawtooth",
    0.08
  );


  setTimeout(
    () =>
      playTone(
        70,
        0.25,
        "sawtooth",
        0.06
      ),
    100
  );
}


function soundGameOver() {

  playTone(
    300,
    0.2,
    "square",
    0.05
  );


  setTimeout(
    () =>
      playTone(
        220,
        0.2,
        "square",
        0.05
      ),
    180
  );


  setTimeout(
    () =>
      playTone(
        140,
        0.35,
        "square",
        0.05
      ),
    360
  );
}


function soundMission() {

  playTone(
    523,
    0.1,
    "sine",
    0.05
  );


  setTimeout(
    () =>
      playTone(
        659,
        0.1,
        "sine",
        0.05
      ),
    100
  );


  setTimeout(
    () =>
      playTone(
        784,
        0.18,
        "sine",
        0.05
      ),
    200
  );
}


function startMusic() {

  if (
    !audioContext ||
    musicOn
  ) {

    return;
  }


  musicOn = true;


  const notes = [
    262,
    330,
    392,
    330
  ];


  let noteIndex = 0;


  musicTimer =
    setInterval(
      function() {

        if (
          gameOver ||
          paused ||
          !gameStarted
        ) {

          return;
        }


        playTone(
          notes[noteIndex],
          0.18,
          "triangle",
          0.018
        );


        noteIndex++;


        if (
          noteIndex >=
          notes.length
        ) {

          noteIndex = 0;
        }

      },
      450
    );
}


function stopMusic() {

  if (musicTimer) {

    clearInterval(
      musicTimer
    );

    musicTimer = null;
  }


  musicOn = false;
}


// ================================
// SAVED DATA
// ================================

let savedCoins =
  Number(
    localStorage.getItem(
      "spaceCoins"
    )
  ) || 0;


let highScore =
  Number(
    localStorage.getItem(
      "spaceHighScore"
    )
  ) || 0;


let unlockedShips;


try {

  unlockedShips =
    JSON.parse(
      localStorage.getItem(
        "unlockedShips"
      )
    );

} catch (e) {

  unlockedShips = null;
}


if (
  !Array.isArray(
    unlockedShips
  )
) {

  unlockedShips =
    [true, false, false];
}


unlockedShips[0] =
  true;


let achievements;


try {

  achievements =
    JSON.parse(
      localStorage.getItem(
        "achievements"
      )
    );

} catch (e) {

  achievements = null;
}


if (
  !Array.isArray(
    achievements
  )
) {

  achievements = [];
}


let missionIndex =
  Number(
    localStorage.getItem(
      "missionIndex"
    )
  ) || 0;


if (
  missionIndex < 0 ||
  missionIndex >= 4
) {

  missionIndex = 0;
}


// ================================
// SHIPS
// ================================

const ships = [

  {
    emoji: "🚀",
    name: "Basic Ship",
    price: 0
  },

  {
    emoji: "🛸",
    name: "UFO",
    price: 50
  },

  {
    emoji: "🛰️",
    name: "Galaxy Ship",
    price: 100
  }

];


let selectedShip = 0;


// ================================
// GAME VARIABLES
// ================================

let score = 0;
let coins = 0;
let lives = 3;
let level = 1;

let gameStarted = false;
let gameOver = false;
let paused = false;

let shield = false;

let enemies = [];
let coinItems = [];
let powerUps = [];

let missionCompletedThisGame =
  false;


// ================================
// MISSIONS
// ================================

const missions = [

  {
    text: "10 Score banao",
    target: 10,
    type: "score"
  },

  {
    text: "5 Coins collect karo",
    target: 5,
    type: "coins"
  },

  {
    text: "20 Score banao",
    target: 20,
    type: "score"
  },

  {
    text: "10 Coins collect karo",
    target: 10,
    type: "coins"
  }

];


// ================================
// SAVE DATA
// ================================

function saveData() {

  localStorage.setItem(
    "spaceCoins",
    savedCoins
  );


  localStorage.setItem(
    "spaceHighScore",
    highScore
  );


  localStorage.setItem(
    "unlockedShips",
    JSON.stringify(
      unlockedShips
    )
  );


  localStorage.setItem(
    "achievements",
    JSON.stringify(
      achievements
    )
  );


  localStorage.setItem(
    "missionIndex",
    missionIndex
  );
}


// ================================
// MENU
// ================================

function updateMenu() {

  menuCoins.textContent =
    "💰 Coins: " +
    savedCoins;


  const ship =
    ships[selectedShip];


  shipNames.textContent =
    ship.emoji +
    " " +
    ship.name;


  if (
    unlockedShips[
      selectedShip
    ]
  ) {

    unlockBtn.textContent =
      "✅ Select Ship";

  } else {

    unlockBtn.textContent =
      "🔓 Unlock " +
      ship.price +
      " 💰";
  }


  const mission =
    missions[missionIndex];


  if (
    missionCompletedThisGame
  ) {

    missionBox.textContent =
      "✅ Mission Complete!";

  } else {

    let progress = 0;


    if (
      mission.type === "score"
    ) {

      progress = score;

    } else {

      progress = coins;
    }


    missionBox.textContent =
      "🎯 " +
      mission.text +
      " (" +
      Math.min(
        progress,
        mission.target
      ) +
      "/" +
      mission.target +
      ")";
  }


  achievementBox.textContent =
    "🏅 Achievements: " +
    achievements.length +
    "/4";
}


// ================================
// SHIP SELECT
// ================================

function selectShip(index) {

  selectedShip = index;

  updateMenu();

  initAudio();


  playTone(
    500 + index * 150,
    0.12,
    "sine",
    0.04
  );
}


// ================================
// BUY SHIP
// ================================

function buyShip() {

  initAudio();


  if (
    unlockedShips[
      selectedShip
    ]
  ) {

    updateMenu();

    return;
  }


  const price =
    ships[
      selectedShip
    ].price;


  if (
    savedCoins >= price
  ) {

    savedCoins -= price;


    unlockedShips[
      selectedShip
    ] = true;


    saveData();

    updateMenu();


    playTone(
      700,
      0.1,
      "sine",
      0.05
    );


    setTimeout(
      () =>
        playTone(
          900,
          0.15,
          "sine",
          0.05
        ),
      100
    );


    alert(
      "🎉 " +
      ships[
        selectedShip
      ].name +
      " unlocked!"
    );

  } else {

    playTone(
      150,
      0.15,
      "square",
      0.04
    );


    alert(
      "💰 Coins kam hain!"
    );
  }
}


// ================================
// PLAYER MOVEMENT
// ================================

game.addEventListener(
  "touchmove",
  function(event) {

    if (
      !gameStarted ||
      gameOver ||
      paused
    ) {

      return;
    }


    event.preventDefault();


    const touch =
      event.touches[0];


    const rect =
      game.getBoundingClientRect();


    let x =
      touch.clientX -
      rect.left;


    x =
      Math.max(
        30,
        Math.min(
          rect.width - 30,
          x
        )
      );


    player.style.left =
      x + "px";

  },
  {
    passive: false
  }
);


// ================================
// COLLISION
// ================================

function isColliding(a, b) {

  const r1 =
    a.getBoundingClientRect();


  const r2 =
    b.getBoundingClientRect();


  return !(
    r1.right < r2.left ||
    r1.left > r2.right ||
    r1.bottom < r2.top ||
    r1.top > r2.bottom
  );
}


// ================================
// LIVES
// ================================

function updateLives() {

  livesText.textContent =
    "❤️".repeat(lives);
}


// ================================
// LEVEL
// ================================

function updateLevel() {

  level =
    Math.floor(
      score / 10
    ) + 1;


  levelText.textContent =
    "🆙 Level " +
    level;
}


// ================================
// EXPLOSION
// ================================

function explosion(x, y) {

  const effect =
    document.createElement(
      "div"
    );


  effect.className =
    "explosion";


  effect.textContent =
    "💥";


  effect.style.left =
    x + "px";


  effect.style.top =
    y + "px";


  game.appendChild(
    effect
  );


  setTimeout(
    function() {

      effect.remove();

    },
    500
  );
}


// ================================
// COIN EFFECT
// ================================

function coinPop(x, y) {

  const pop =
    document.createElement(
      "div"
    );


  pop.className =
    "coinPop";


  pop.textContent =
    "+1 💰";


  pop.style.left =
    x + "px";


  pop.style.top =
    y + "px";


  game.appendChild(
    pop
  );


  setTimeout(
    function() {

      pop.remove();

    },
    700
  );
}


// ================================
// SMART ENEMY CREATION
// ================================

function createEnemy() {

  if (
    !gameStarted ||
    gameOver ||
    paused
  ) {

    return;
  }


  /*
    Maximum enemies slowly increase
    but never become too many.
  */

  const maxEnemies =
    Math.min(
      3 +
      Math.floor(
        level / 3
      ),
      6
    );


  if (
    enemies.length >=
    maxEnemies
  ) {

    return;
  }


  const enemy =
    document.createElement(
      "div"
    );


  const types = [
    "☄️",
    "🌑",
    "🔥",
    "💥"
  ];


  const type =
    Math.floor(
      Math.random() *
      types.length
    );


  enemy.textContent =
    types[type];


  enemy.style.position =
    "absolute";


  enemy.style.width =
    "50px";


  enemy.style.height =
    "50px";


  enemy.style.top =
    "-60px";


  enemy.style.left =
    Math.random() *
    (game.clientWidth - 50) +
    "px";


  enemy.style.fontSize =
    "40px";


  enemy.style.display =
    "flex";


  enemy.style.alignItems =
    "center";


  enemy.style.justifyContent =
    "center";


  enemy.style.zIndex =
    "10";


  enemy.className =
    "enemy";


  game.appendChild(
    enemy
  );


  /*
    Enemy speed increases
    gradually with level.
  */

  const baseSpeed =
    190 +
    Math.min(
      level * 12,
      130
    );


  const randomSpeed =
    Math.random() *
    60;


  /*
    Some enemies move sideways.
  */

  const moving =
    Math.random() <
    Math.min(
      0.15 +
      level * 0.04,
      0.45
    );


  const direction =
    Math.random() <
    0.5
      ? -1
      : 1;


  enemies.push({

    element: enemy,

    y: -60,

    x:
      parseFloat(
        enemy.style.left
      ),

    speed:
      baseSpeed +
      randomSpeed,

    moving:
      moving,

    direction:
      direction,

    wave:
      Math.random() *
      Math.PI * 2,

    lastTime:
      performance.now()

  });
}


// ================================
// CREATE COIN
// ================================

function createCoin() {

  if (
    !gameStarted ||
    gameOver ||
    paused ||
    coinItems.length >= 2
  ) {

    return;
  }


  const coin =
    document.createElement(
      "div"
    );


  coin.textContent =
    "💰";


  coin.style.position =
    "absolute";


  coin.style.width =
    "40px";


  coin.style.height =
    "40px";


  coin.style.top =
    "-45px";


  coin.style.left =
    Math.random() *
    (game.clientWidth - 40) +
    "px";


  coin.style.fontSize =
    "32px";


  coin.style.display =
    "flex";


  coin.style.alignItems =
    "center";


  coin.style.justifyContent =
    "center";


  coin.style.zIndex =
    "12";


  game.appendChild(
    coin
  );


  coinItems.push({

    element: coin,

    y: -45,

    lastTime:
      performance.now()

  });
}


// ================================
// CREATE SHIELD
// ================================

function createShield() {

  if (
    !gameStarted ||
    gameOver ||
    paused ||
    shield ||
    powerUps.length >= 1
  ) {

    return;
  }


  const item =
    document.createElement(
      "div"
    );


  item.textContent =
    "🛡️";


  item.style.position =
    "absolute";


  item.style.width =
    "45px";


  item.style.height =
    "45px";


  item.style.top =
    "-50px";


  item.style.left =
    Math.random() *
    (game.clientWidth - 45) +
    "px";


  item.style.fontSize =
    "34px";


  item.style.display =
    "flex";


  item.style.alignItems =
    "center";


  item.style.justifyContent =
    "center";


  item.style.zIndex =
    "13";


  game.appendChild(
    item
  );


  powerUps.push({

    element: item,

    y: -50,

    lastTime:
      performance.now()

  });
}


// ================================
// ACTIVATE SHIELD
// ================================

function activateShield() {

  initAudio();

  soundShield();


  shield = true;


  player.classList.add(
    "shield"
  );


  shieldStatus.classList.add(
    "active"
  );


  setTimeout(
    function() {

      shield = false;


      player.classList.remove(
        "shield"
      );


      shieldStatus.classList.remove(
        "active"
      );

    },
    5000
  );
}


// ================================
// MISSION CHECK
// ================================

function checkMission() {

  if (
    missionCompletedThisGame
  ) {

    return;
  }


  const mission =
    missions[
      missionIndex
    ];


  let progress = 0;


  if (
    mission.type === "score"
  ) {

    progress = score;

  } else {

    progress = coins;
  }


  if (
    progress >=
    mission.target
  ) {

    missionCompletedThisGame =
      true;


    savedCoins += 25;


    saveData();


    soundMission();


    missionBox.textContent =
      "✅ Mission Complete! +25 💰";


    menuCoins.textContent =
      "💰 Coins: " +
      savedCoins;


    missionIndex++;


    if (
      missionIndex >=
      missions.length
    ) {

      missionIndex = 0;
    }


    saveData();
  }
}


// ================================
// ACHIEVEMENTS
// ================================

function checkAchievements() {

  let changed = false;


  if (
    score >= 10 &&
    !achievements.includes(
      "10 Score"
    )
  ) {

    achievements.push(
      "10 Score"
    );

    changed = true;
  }


  if (
    score >= 25 &&
    !achievements.includes(
      "25 Score"
    )
  ) {

    achievements.push(
      "25 Score"
    );

    changed = true;
  }


  if (
    savedCoins >= 10 &&
    !achievements.includes(
      "10 Coins"
    )
  ) {

    achievements.push(
      "10 Coins"
    );

    changed = true;
  }


  if (
    level >= 5 &&
    !achievements.includes(
      "Level 5"
    )
  ) {

    achievements.push(
      "Level 5"
    );

    changed = true;
  }


  if (changed) {

    localStorage.setItem(
      "achievements",
      JSON.stringify(
        achievements
      )
    );


    playTone(
      850,
      0.15,
      "sine",
      0.04
    );
  }


  achievementBox.textContent =
    "🏅 Achievements: " +
    achievements.length +
    "/4";
}


// ================================
// UI UPDATE
// ================================

function updateUI() {

  scoreText.textContent =
    "Score: " +
    score;


  coinsText.textContent =
    "💰 Coins: " +
    coins;


  highScoreText.textContent =
    "🏆 Best: " +
    highScore;


  updateLives();

  updateLevel();

  updateMenu();

  checkMission();

  checkAchievements();
}


// ================================
// GAME LOOP
// ================================

function gameLoop(time) {

  if (
    !gameStarted ||
    gameOver
  ) {

    requestAnimationFrame(
      gameLoop
    );

    return;
  }


  if (!paused) {

    updateEnemies(time);

    updateCoins(time);

    updatePowerUps(time);
  }


  requestAnimationFrame(
    gameLoop
  );
}


// ================================
// SMART ENEMY UPDATE
// ================================

function updateEnemies(time) {

  for (
    let i =
      enemies.length - 1;
    i >= 0;
    i--
  ) {

    const data =
      enemies[i];


    const delta =
      (
        time -
        data.lastTime
      ) / 1000;


    data.lastTime =
      time;


    /*
      Vertical movement
    */

    data.y +=
      data.speed *
      delta;


    /*
      Side movement
      only for some enemies
    */

    if (
      data.moving
    ) {

      data.wave +=
        delta * 3;


      data.x +=
        Math.sin(
          data.wave
        ) *
        35 *
        delta *
        data.direction;


      data.x =
        Math.max(
          0,
          Math.min(
            game.clientWidth - 50,
            data.x
          )
        );


      data.element.style.left =
        data.x + "px";
    }


    data.element.style.top =
      data.y + "px";


    // =========================
    // COLLISION
    // =========================

    if (
      isColliding(
        player,
        data.element
      )
    ) {

      const rect =
        data.element
        .getBoundingClientRect();


      explosion(
        rect.left,
        rect.top
      );


      data.element.remove();


      enemies.splice(
        i,
        1
      );


      if (shield) {

        playTone(
          900,
          0.1,
          "sine",
          0.04
        );


        continue;
      }


      soundHit();


      lives--;


      updateLives();


      if (
        lives <= 0
      ) {

        endGame();
      }


      continue;
    }


    // =========================
    // PASSED PLAYER
    // =========================

    if (
      data.y >
      game.clientHeight
    ) {

      data.element.remove();


      enemies.splice(
        i,
        1
      );


      score++;


      if (
        score >
        highScore
      ) {

        highScore =
          score;


        localStorage.setItem(
          "spaceHighScore",
          highScore
        );
      }


      updateUI();
    }
  }
}


// ================================
// COINS UPDATE
// ================================

function updateCoins(time) {

  for (
    let i =
      coinItems.length - 1;
    i >= 0;
    i--
  ) {

    const data =
      coinItems[i];


    const delta =
      (
        time -
        data.lastTime
      ) / 1000;


    data.lastTime =
      time;


    data.y +=
      170 * delta;


    data.element.style.top =
      data.y + "px";


    if (
      isColliding(
        player,
        data.element
      )
    ) {

      const rect =
        data.element
        .getBoundingClientRect();


      coinPop(
        rect.left,
        rect.top
      );


      data.element.remove();


      coinItems.splice(
        i,
        1
      );


      coins++;


      savedCoins++;


      localStorage.setItem(
        "spaceCoins",
        savedCoins
      );


      soundCoin();


      updateUI();


      continue;
    }


    if (
      data.y >
      game.clientHeight
    ) {

      data.element.remove();


      coinItems.splice(
        i,
        1
      );
    }
  }
}


// ================================
// POWERUP UPDATE
// ================================

function updatePowerUps(time) {

  for (
    let i =
      powerUps.length - 1;
    i >= 0;
    i--
  ) {

    const data =
      powerUps[i];


    const delta =
      (
        time -
        data.lastTime
      ) / 1000;


    data.lastTime =
      time;


    data.y +=
      160 * delta;


    data.element.style.top =
      data.y + "px";


    if (
      isColliding(
        player,
        data.element
      )
    ) {

      data.element.remove();


      powerUps.splice(
        i,
        1
      );


      activateShield();


      continue;
    }


    if (
      data.y >
      game.clientHeight
    ) {

      data.element.remove();


      powerUps.splice(
        i,
        1
      );
    }
  }
}


// ================================
// ENEMY SPAWN TIMER
// ================================

setInterval(
  function() {

    if (
      gameStarted &&
      !gameOver &&
      !paused
    ) {

      createEnemy();
    }

  },
  1100
);


// ================================
// COIN SPAWN TIMER
// ================================

setInterval(
  function() {

    if (
      gameStarted &&
      !gameOver &&
      !paused
    ) {

      createCoin();
    }

  },
  2200
);


// ================================
// SHIELD SPAWN TIMER
// ================================

setInterval(
  function() {

    if (
      gameStarted &&
      !gameOver &&
      !paused
    ) {

      if (
        Math.random() <
        0.5
      ) {

        createShield();
      }
    }

  },
  6000
);


// ================================
// START GAME
// ================================

function startGame() {

  if (
    !unlockedShips[
      selectedShip
    ]
  ) {

    alert(
      "Pehle ship unlock karo!"
    );

    return;
  }


  initAudio();

  soundStart();

  startMusic();


  score = 0;
  coins = 0;
  lives = 3;
  level = 1;


  gameStarted = true;
  gameOver = false;
  paused = false;
  shield = false;


  missionCompletedThisGame =
    false;


  enemies = [];
  coinItems = [];
  powerUps = [];


  player.textContent =
    ships[
      selectedShip
    ].emoji;


  player.classList.remove(
    "shield"
  );


  shieldStatus.classList.remove(
    "active"
  );


  pauseBtn.textContent =
    "⏸️";


  document.getElementById(
    "startScreen"
  ).style.display =
    "none";


  updateUI();
}


// ================================
// PAUSE
// ================================

function togglePause() {

  if (
    !gameStarted ||
    gameOver
  ) {

    return;
  }


  paused =
    !paused;


  pauseBtn.textContent =
    paused
      ? "▶️"
      : "⏸️";


  const now =
    performance.now();


  enemies.forEach(
    function(item) {

      item.lastTime =
        now;
    }
  );


  coinItems.forEach(
    function(item) {

      item.lastTime =
        now;
    }
  );


  powerUps.forEach(
    function(item) {

      item.lastTime =
        now;
    }
  );


  if (paused) {

    playTone(
      250,
      0.12,
      "square",
      0.03
    );

  } else {

    playTone(
      500,
      0.12,
      "square",
      0.03
    );
  }
}


// ================================
// GAME OVER
// ================================

function endGame() {

  if (gameOver) {
    return;
  }


  gameOver = true;


  stopMusic();

  soundGameOver();


  if (
    score > highScore
  ) {

    highScore =
      score;
  }


  saveData();


  updateUI();


  const message =
    document.createElement(
      "div"
    );


  message.id =
    "gameOver";


  message.innerHTML =
    "💀 GAME OVER" +

    "<small>" +
    "🏆 Score: " +
    score +
    "<br>" +
    "💰 Coins: " +
    coins +
    "<br>" +
    "🆙 Level: " +
    level +
    "</small>" +

    '<button onclick="restartGame()">' +
    "🔄 RESTART" +
    "</button>";


  game.appendChild(
    message
  );
}


// ================================
// RESTART
// ================================

function restartGame() {

  stopMusic();

  location.reload();
}


// ================================
// INITIAL LOAD
// ================================

highScoreText.textContent =
  "🏆 Best: " +
  highScore;


updateMenu();

updateLives();


requestAnimationFrame(
  gameLoop
);