window.onload = function () {
  const angleSlider = document.getElementById("angle");
  const velocitySlider = document.getElementById("velocity");
  const launchBtn = document.getElementById("launchBtn");
  const resetBtn = document.getElementById("resetBtn");

  const angleValue = document.getElementById("angleValue");
  const velocityValue = document.getElementById("velocityValue");

  const canvas = document.getElementById("canvas");
  const ctx = canvas.getContext("2d");

  const g = 9.8;
  const scale = 3;
  let animationFrameId;

  let score = 0;
  let shots = 0;
  let history = [];

  const scoreValue = document.getElementById("scoreValue");
  const shotsValue = document.getElementById("shotsValue");
  const historyValue = document.getElementById("history");

  angleSlider.oninput = () => angleValue.textContent = angleSlider.value;
  velocitySlider.oninput = () => velocityValue.textContent = velocitySlider.value;

  launchBtn.onclick = () => launch();
  resetBtn.onclick = () => reset();

  let target = generateTarget();

  function generateTarget() {
    const x = Math.random() * (canvas.width - 150) + 100;
    return { x: x, y: canvas.height - 20, radius: 15 };
  }

  function updateScoreDisplay() {
    scoreValue.textContent = score;
    shotsValue.textContent = shots;
    historyValue.textContent = history.join(", ") || "-";
  }

  function drawGrid() {
    ctx.strokeStyle = "#d0d0d0";
    ctx.lineWidth = 0.5;
    const step = 50;

    for (let x = 0; x <= canvas.width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
      ctx.fillStyle = "#555";
      ctx.font = "12px Arial";
      ctx.fillText((x / scale).toFixed(0) + " m", x + 2, canvas.height - 5);
    }

    for (let y = 0; y <= canvas.height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
      if (y !== canvas.height) {
        ctx.fillStyle = "#555";
        ctx.font = "12px Arial";
        ctx.fillText(((canvas.height - y - 20) / scale).toFixed(0) + " m", 2, y - 2);
      }
    }
  }

  function drawGround() {
    ctx.strokeStyle = "#333";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, canvas.height - 20);
    ctx.lineTo(canvas.width, canvas.height - 20);
    ctx.stroke();
  }

  function drawTarget() {
    ctx.beginPath();
    ctx.arc(target.x, target.y - target.radius, target.radius, 0, Math.PI * 2);
    ctx.fillStyle = "red";
    ctx.fill();
    ctx.stroke();
  }

  function launch() {
    let t = 0;
    let maxHeight = 0;
    let range = 0;
    shots++;

    const trajectoryPoints = [];

    function draw() {
      let x = velocitySlider.value * Math.cos(angleSlider.value * Math.PI / 180) * t;
      let y = velocitySlider.value * Math.sin(angleSlider.value * Math.PI / 180) * t - 0.5 * g * t * t;

      if (y > maxHeight) maxHeight = y;
      range = x;

      let canvasX = x * scale;
      let canvasY = canvas.height - (y * scale) - 20;

      trajectoryPoints.push({ x: canvasX, y: canvasY });

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      drawGrid();
      drawGround();
      drawTarget();

      ctx.beginPath();
      ctx.moveTo(trajectoryPoints[0].x, trajectoryPoints[0].y);
      for (let i = 1; i < trajectoryPoints.length; i++) {
        ctx.lineTo(trajectoryPoints[i].x, trajectoryPoints[i].y);
      }
      ctx.strokeStyle = "blue";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(canvasX + 3, canvasY + 3, 6, 0, Math.PI * 2);
      ctx.fillStyle = "orange";
      ctx.fill();
      ctx.stroke();

      let dx = canvasX - target.x;
      let dy = canvasY - (target.y - target.radius);
      if (Math.sqrt(dx * dx + dy * dy) < target.radius + 6) {
        alert("🎯 Hit the target!");
        score++;
        history.push("H");
        updateScoreDisplay();
        cancelAnimationFrame(animationFrameId);
        target = generateTarget();
        return;
      }

      t += 0.1;

      if (canvasY < canvas.height) {
        animationFrameId = requestAnimationFrame(draw);
      } else {
        history.push("M");
        updateScoreDisplay();
        document.getElementById("range").textContent = range.toFixed(2);
        document.getElementById("height").textContent = maxHeight.toFixed(2);
        target = generateTarget();
        drawTarget();
      }
    }

    draw();
  }

  function reset() {
    cancelAnimationFrame(animationFrameId);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGrid();
    drawGround();
    target = generateTarget();
    drawTarget();
    document.getElementById("range").textContent = 0;
    document.getElementById("height").textContent = 0;
    angleSlider.value = 45;
    velocitySlider.value = 20;
    angleValue.textContent = 45;
    velocityValue.textContent = 20;
    score = 0;
    shots = 0;
    history = [];
    updateScoreDisplay();
  }

  drawGrid();
  drawGround();
  drawTarget();
  updateScoreDisplay();
};