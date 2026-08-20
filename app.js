let totalSeconds = 1500;
let remainingSeconds = 1500;
let interval = null;
let isRunning = false;
const CIRCUMFERENCE = 2 * Math.PI * 120;

const timerText = document.getElementById("timer-text");
const timerLabel = document.getElementById("timer-label");
const ringFg = document.getElementById("ring-fg");
const startBtn = document.getElementById("start-btn");
const pauseBtn = document.getElementById("pause-btn");
const resumeBtn = document.getElementById("resume-btn");
const resetBtn = document.getElementById("reset-btn");
const fullscreenBtn = document.getElementById("fullscreen-btn");
const customInput = document.getElementById("custom-input");
const fsOverlay = document.getElementById("fullscreen-overlay");
const fsTimer = document.getElementById("fs-timer");
const fsLabel = document.getElementById("fs-label");
const fsClose = document.getElementById("fs-close");

ringFg.style.strokeDasharray = CIRCUMFERENCE;
ringFg.style.strokeDashoffset = 0;

function formatTime(secs) {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  if (h > 0) return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function updateDisplay() {
  timerText.textContent = formatTime(remainingSeconds);
  fsTimer.textContent = formatTime(remainingSeconds);

  const progress = totalSeconds > 0 ? remainingSeconds / totalSeconds : 0;
  ringFg.style.strokeDashoffset = CIRCUMFERENCE * (1 - progress);

  // Color warnings
  ringFg.classList.remove("warning", "danger", "done");
  if (remainingSeconds <= 0) {
    ringFg.classList.add("done");
  } else if (remainingSeconds <= 10) {
    ringFg.classList.add("danger");
  } else if (remainingSeconds <= 60) {
    ringFg.classList.add("warning");
  }

  // Update page title
  document.title = `${formatTime(remainingSeconds)} - Countdown Timer`;
}

function playAlarm() {
  const type = document.getElementById("alarm-choice").value;
  const ctx = new (window.AudioContext || window.webkitAudioContext)();

  if (type === "beep") {
    [0, 0.2, 0.4].forEach((delay) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 880;
      osc.type = "sine";
      gain.gain.value = 0.3;
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + 0.15);
    });
  } else if (type === "chime") {
    [523, 659, 784, 1047].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = freq;
      osc.type = "sine";
      gain.gain.value = 0.2;
      osc.start(ctx.currentTime + i * 0.15);
      osc.stop(ctx.currentTime + i * 0.15 + 0.3);
    });
  } else {
    [440, 440, 440, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = freq;
      osc.type = "square";
      gain.gain.value = 0.15;
      osc.start(ctx.currentTime + i * 0.2);
      osc.stop(ctx.currentTime + i * 0.2 + 0.15);
    });
  }
}

function timerDone() {
  isRunning = false;
  clearInterval(interval);
  interval = null;
  timerLabel.textContent = "Time's up!";
  fsLabel.textContent = "Time's up!";

  playAlarm();

  // Show fullscreen
  fsOverlay.classList.remove("hidden");

  // Notification
  if (Notification.permission === "granted") {
    new Notification("Countdown Timer", { body: "Time's up! ⏰", icon: "⏱" });
  }
}

function startTimer() {
  const hrs = parseInt(document.getElementById("input-hrs").value) || 0;
  const min = parseInt(document.getElementById("input-min").value) || 0;
  const sec = parseInt(document.getElementById("input-sec").value) || 0;
  totalSeconds = hrs * 3600 + min * 60 + sec;

  if (totalSeconds <= 0) return;

  remainingSeconds = totalSeconds;
  isRunning = true;
  timerLabel.textContent = "Running";
  customInput.classList.add("hidden");

  startBtn.classList.add("hidden");
  pauseBtn.classList.remove("hidden");
  resumeBtn.classList.add("hidden");

  updateDisplay();
  interval = setInterval(() => {
    remainingSeconds--;
    updateDisplay();
    if (remainingSeconds <= 0) timerDone();
  }, 1000);
}

function pauseTimer() {
  clearInterval(interval);
  interval = null;
  isRunning = false;
  timerLabel.textContent = "Paused";
  pauseBtn.classList.add("hidden");
  resumeBtn.classList.remove("hidden");
}

function resumeTimer() {
  isRunning = true;
  timerLabel.textContent = "Running";
  resumeBtn.classList.add("hidden");
  pauseBtn.classList.remove("hidden");

  interval = setInterval(() => {
    remainingSeconds--;
    updateDisplay();
    if (remainingSeconds <= 0) timerDone();
  }, 1000);
}

function resetTimer() {
  clearInterval(interval);
  interval = null;
  isRunning = false;
  remainingSeconds = 0;
  totalSeconds = 0;
  timerText.textContent = "00:00";
  timerLabel.textContent = "Ready";
  ringFg.style.strokeDashoffset = 0;
  ringFg.classList.remove("warning", "danger", "done");
  document.title = "Countdown Timer";

  startBtn.classList.remove("hidden");
  pauseBtn.classList.add("hidden");
  resumeBtn.classList.add("hidden");
  customInput.classList.remove("hidden");
  fsOverlay.classList.add("hidden");
}

// Presets
document.querySelectorAll(".preset").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".preset").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    const secs = parseInt(btn.dataset.seconds);
    const hrs = Math.floor(secs / 3600);
    const min = Math.floor((secs % 3600) / 60);
    const sec = secs % 60;
    document.getElementById("input-hrs").value = hrs;
    document.getElementById("input-min").value = min;
    document.getElementById("input-sec").value = sec;

    if (!isRunning) {
      totalSeconds = secs;
      remainingSeconds = secs;
      updateDisplay();
    }
  });
});

// Controls
startBtn.addEventListener("click", startTimer);
pauseBtn.addEventListener("click", pauseTimer);
resumeBtn.addEventListener("click", resumeTimer);
resetBtn.addEventListener("click", resetTimer);

// Fullscreen
fullscreenBtn.addEventListener("click", () => {
  if (remainingSeconds > 0 || isRunning) {
    fsOverlay.classList.remove("hidden");
  }
});

fsClose.addEventListener("click", () => fsOverlay.classList.add("hidden"));

// Keyboard shortcuts
document.addEventListener("keydown", (e) => {
  if (e.code === "Space") {
    e.preventDefault();
    if (!isRunning && remainingSeconds > 0) resumeTimer();
    else if (isRunning) pauseTimer();
  }
  if (e.code === "Enter" && !isRunning) startTimer();
  if (e.code === "Escape") {
    fsOverlay.classList.add("hidden");
    resetTimer();
  }
});

// Request notification permission
if ("Notification" in window && Notification.permission === "default") {
  Notification.requestPermission();
}

// Init
updateDisplay();
