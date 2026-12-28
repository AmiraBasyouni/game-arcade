const game_canvas = document.getElementById("game-canvas");

game_canvas.onkeydown = function (e) {
  var keys = {
    /*
    37: "left",
    39: "right",
    40: "down",
    38: "rotate",
    32: "drop",
    */
    ArrowLeft: "left",
    ArrowRight: "right",
    ArrowDown: "down",
    ArrowUp: "rotate",
    " ": "drop",
    Enter: "start or pause",
  };
  /*
  if (typeof keys[e.keyCode] != "undefined") {
    keyPress(keys[e.keyCode]);
  */
  if (typeof keys[e.key] != "undefined") {
    e.preventDefault();
    keyPress(keys[e.key]);
    render();
  }
};
