// storing canvas and context in variables
const canvasElement = document.getElementById("game-canvas");
const ctx = canvasElement.getContext("2d");

// initial states:
const INITIAL_OBSTACLE_X_POSITION = canvasElement.width + 100;
const INITIAL_OBSTACLE_SPEED = 2.5;
const INCREMENT_OBSTACLE_SPEED = 0.005;

// Game status
const game = {
  status: "preview",
  score: 0,
  difficulty: INITIAL_OBSTACLE_SPEED,
};

// Ground
const GROUND_HEIGHT = 100;
const ground = {
  x: 0,
  height: GROUND_HEIGHT,
  y: canvasElement.height - GROUND_HEIGHT,
};

// User
const user_img = new Image();
user_img.src = "./dino-bigger.png";
const user = {
  height: 0,
  width: 0,
  x: { position: 50 },
  y: { position: ground.y - 0, velocity: 0 },
};

// Obstacle
const obstacle_img = new Image();
obstacle_img.src = "./obstacle.png";
const obstacle = {
  height: 0,
  width: 0,
  x: { position: INITIAL_OBSTACLE_X_POSITION },
  y: { position: ground.y - 0 },
};

// event listeners
canvasElement.addEventListener("keydown", respond_to_keydown);
canvasElement.addEventListener("click", respond_to_click);
canvasElement.addEventListener("touchstart", respond_to_touch);

function respond_to_keydown(event) {
  // if space-key is pressed
  if (event.key == " ") {
    // don't scroll
    event.preventDefault();
    if (game.status === "preview") {
      start_game();
    } else if (game.status === "playing") {
      jump();
    }
  }

  // if r-key is pressed and game is over
  if (event.key == "r") {
    restart_game();
  }

  /*
   // right arrow is pressed
   if (event.keyCode == 39 && user_x < 250) {
	user_x += 5;
    }
    // left arrow is pressed
    if (event.keyCode == 37 && user_x > 0){
	user_x -= 5;
    }
    // up arrow is pressed
  */
}
function respond_to_click() {
  switch (game.status) {
    case "preview": {
      start_game();
      break;
    }
    case "playing": {
      jump();
      break;
    }
    case "gameOver": {
      restart_game();
    }
  }
}
function respond_to_touch() {
  switch (game.status) {
    case "preview": {
      start_game();
      break;
    }
    case "playing": {
      jump();
      break;
    }
    case "gameOver": {
      restart_game();
    }
  }
}

async function preview_game() {
  ctx.fillStyle = "black";
  ctx.font = "24px serif";
  ctx.textAlign = "center";
  ctx.fillText(
    "loading assets...",
    canvasElement.width / 2,
    canvasElement.height / 2,
  );

  await loadAssets();
  draw_canvas();

  // preview message
  ctx.fillStyle = "#454545";
  ctx.font = "24px serif";
  ctx.textAlign = "center";
  ctx.fillText(
    "click, tap, or press space to start",
    canvasElement.width / 2,
    canvasElement.height / 2,
  );
}
function start_game() {
  if (game.status === "preview") {
    window.requestAnimationFrame(update_canvas);
    game.status = "playing";
  }
}
function restart_game() {
  if (game.status === "gameOver") {
    // start new game
    game.status = "playing";
    obstacle.x.position = INITIAL_OBSTACLE_X_POSITION;
    user.y.velocity = 0;
    user.y.position = ground.y - user.height;
    game.score = 0;
    game.difficulty = INITIAL_OBSTACLE_SPEED;
  }
}
function jump() {
  // if user is on the ground, and the game is ongoing:
  if (user.y.position == ground.y - user.height && game.status === "playing") {
    user.y.velocity = 15;
    game.score += 1;
  }
}

function draw_canvas() {
  ctx.fillStyle = "black";

  // clear canvas
  ctx.clearRect(0, 0, canvasElement.width, canvasElement.height);

  // draw ground, user, and obstacle
  ctx.fillRect(ground.x, ground.y, canvasElement.width, ground.height);
  ctx.drawImage(user_img, user.x.position, user.y.position);
  ctx.drawImage(obstacle_img, obstacle.x.position, obstacle.y.position);

  // print score
  ctx.font = "16px serif";
  ctx.textAlign = "end";
  ctx.fillText(`score: ${game.score}`, canvasElement.width - 10, 20);
}

function isCollision() {
  const isYCollision = obstacle.y.position - obstacle.height < user.y.position;
  const isXCollision =
    user.x.position + user.width >= obstacle.x.position &&
    user.x.position <= obstacle.x.position;
  return isYCollision && isXCollision;
}

function update_canvas() {
  draw_canvas();

  if (game.status === "playing") {
    move_obstacle();
    // gravity: user descends
    user.y.position -= user.y.velocity;
    // gravity: if user is above ground, adjust fall speed
    if (user.y.position < ground.y - user.height) {
      user.y.velocity -= 1;
    } else {
      user.y.velocity = 0;
    }
    game.difficulty += INCREMENT_OBSTACLE_SPEED;
  }

  // if collision occurs, game_over
  if (isCollision()) {
    game.status = "gameOver";
    // write "game over"
    ctx.font = "48px serif";
    ctx.textAlign = "center";
    ctx.strokeText(
      "Game Over",
      canvasElement.width / 2,
      canvasElement.height / 2,
    );
    // write restart instructions
    ctx.font = "24px serif";
    ctx.fillStyle = "#454545";
    ctx.fillText(
      "click, tap, or press r to restart",
      canvasElement.width / 2,
      canvasElement.height / 2 + 35,
    );
    ctx.fillStyle = "black";
  }

  window.requestAnimationFrame(update_canvas);
}

function move_obstacle() {
  if (obstacle.x.position > -obstacle.width) {
    obstacle.x.position -= game.difficulty;
  } else {
    obstacle.x.position = canvasElement.width;
  }
}

async function loadAssets() {
  await obstacle_img.decode();
  await user_img.decode();
}

// fix image specifications
obstacle_img.onload = () => {
  obstacle.height = obstacle_img.height;
  obstacle.width = obstacle_img.width;
  obstacle.y.position = ground.y - obstacle_img.height;
};
user_img.onload = () => {
  user.height = user_img.height;
  user.width = user_img.width;
  user.y.position = ground.y - user_img.height;
};

// wait for assets to load before rendering
preview_game();
