const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startScreen = document.getElementById("startScreen");
const gameScreen = document.getElementById("gameScreen");
const previewPanel = document.getElementById("previewPanel");
const postMortem = document.getElementById("postMortem");
const feedback = document.getElementById("feedback");
const trackSelect = document.getElementById("trackSelect");
const randomTestResult = document.getElementById("randomTestResult");

const scoreValue = document.getElementById("scoreValue");
const xpValue = document.getElementById("xpValue");
const delayValue = document.getElementById("delayValue");
const violationValue = document.getElementById("violationValue");
const completedValue = document.getElementById("completedValue");
const modeValue = document.getElementById("modeValue");
const timingValue = document.getElementById("timingValue");
const badgeValue = document.getElementById("badgeValue");
const campaignProgressValue = document.getElementById("campaignProgressValue");
const campaignScoreValue = document.getElementById("campaignScoreValue");

const lanes = ["Design", "Development", "Testing", "Deployment", "Stakeholder"];
const hitZoneX = 175;
const STORAGE = {
  completedTracks: "deadlineDash.completedTracks.v2",
  campaignScores: "deadlineDash.campaignScores.v2",
  badges: "deadlineDash.badges.v2",
  leaderboard: "deadlineDash.dailyLeaderboard.v2"
};

const campaignTracks = createCampaignTracks();
let game = null;
let pendingRun = null;
let animationId = null;
let lastResult = null;
let audioContext = null;

populateTrackSelector();
updateProfileStats();

document.getElementById("startButton").addEventListener("click", () => {
  unlockAudio();
  showTrackPreview(Number(trackSelect.value));
});
document.getElementById("dailyButton").addEventListener("click", () => {
  unlockAudio();
  showDailyPreview();
});
document.getElementById("randomTestButton").addEventListener("click", runNfrRandomTest);
document.getElementById("resetButton").addEventListener("click", resetEverything);
document.getElementById("resetGameButton").addEventListener("click", resetEverything);
canvas.addEventListener("click", handleCanvasClick);

previewPanel.addEventListener("click", (event) => {
  if (event.target.id === "beginRunButton") {
    unlockAudio();
    beginPendingRun();
  }

  if (event.target.id === "backToStartButton") {
    resetEverything();
  }
});

postMortem.addEventListener("click", (event) => {
  if (event.target.id === "exportResultButton") {
    exportResultCsv();
  }

  if (event.target.id === "nextTrackButton") {
    const nextTrack = Number(event.target.dataset.nextTrack);
    postMortem.classList.add("hidden");
    showTrackPreview(nextTrack);
  }
});

function createCampaignTracks() {
  return [
    track(1, "Kickoff Network", "Intro", [
      task("A", "Requirements", "Design", 2, [], true),
      task("B", "UI Design", "Design", 3, ["A"], true),
      task("C", "Development", "Development", 4, ["B"], true),
      task("D", "Testing", "Testing", 2, ["C"], true),
      task("E", "Deployment", "Deployment", 1, ["D"], true),
      task("F", "Stakeholder Review", "Stakeholder", 2, ["B"], false)
    ]),
    track(2, "Parallel Prototype", "Easy", [
      task("A", "Scope Lock", "Design", 1, [], true),
      task("B", "Wireframes", "Design", 2, ["A"], true),
      task("C", "API Build", "Development", 3, ["B"], true),
      task("D", "Interface Build", "Development", 2, ["B"], false),
      task("E", "QA Pass", "Testing", 2, ["C", "D"], true),
      task("F", "Release Notes", "Deployment", 1, ["E"], true),
      task("G", "Client Check", "Stakeholder", 1, ["B"], false)
    ]),
    track(3, "Feature Sprint", "Easy+", [
      task("A", "Backlog Groom", "Design", 2, [], true),
      task("B", "Architecture", "Design", 2, ["A"], true),
      task("C", "Frontend Module", "Development", 3, ["B"], false),
      task("D", "Backend Module", "Development", 4, ["B"], true),
      task("E", "Integration Test", "Testing", 2, ["C", "D"], true),
      task("F", "Security Review", "Testing", 1, ["D"], false),
      task("G", "Pilot Deploy", "Deployment", 2, ["E"], true),
      task("H", "Sponsor Demo", "Stakeholder", 1, ["G"], true)
    ]),
    track(4, "Risk Review", "Moderate", [
      task("A", "Charter", "Design", 1, [], true),
      task("B", "Dependency Map", "Design", 2, ["A"], true),
      task("C", "Core Build", "Development", 4, ["B"], true),
      task("D", "Report Module", "Development", 2, ["B"], false),
      task("E", "Data Validation", "Testing", 2, ["C"], true),
      task("F", "Usability Check", "Testing", 1, ["D"], false),
      task("G", "Staging Deploy", "Deployment", 2, ["E", "F"], true),
      task("H", "Training Pack", "Stakeholder", 1, ["D"], false),
      task("I", "Go Live", "Deployment", 1, ["G"], true)
    ]),
    track(5, "Quality Gate", "Moderate", [
      task("A", "Requirements Freeze", "Design", 2, [], true),
      task("B", "UX Flow", "Design", 2, ["A"], false),
      task("C", "System Design", "Design", 3, ["A"], true),
      task("D", "Service Build", "Development", 4, ["C"], true),
      task("E", "UI Build", "Development", 3, ["B", "C"], false),
      task("F", "Unit Tests", "Testing", 2, ["D"], true),
      task("G", "Acceptance Tests", "Testing", 2, ["E", "F"], true),
      task("H", "Deployment Script", "Deployment", 1, ["D"], false),
      task("I", "Stakeholder Signoff", "Stakeholder", 1, ["G"], true),
      task("J", "Production Launch", "Deployment", 1, ["I", "H"], true)
    ]),
    track(6, "Release Train", "Moderate+", [
      task("A", "Initiation", "Design", 1, [], true),
      task("B", "Solution Design", "Design", 3, ["A"], true),
      task("C", "Sprint Build 1", "Development", 3, ["B"], true),
      task("D", "Sprint Build 2", "Development", 3, ["B"], false),
      task("E", "API Contract", "Development", 2, ["B"], false),
      task("F", "Integration", "Testing", 3, ["C", "D", "E"], true),
      task("G", "Regression", "Testing", 2, ["F"], true),
      task("H", "UAT Workshop", "Stakeholder", 1, ["D"], false),
      task("I", "Release Candidate", "Deployment", 2, ["G", "H"], true),
      task("J", "Cutover", "Deployment", 1, ["I"], true),
      task("K", "Benefits Review", "Stakeholder", 1, ["J"], false)
    ]),
    track(7, "Integration Maze", "Hard", [
      task("A", "Discovery", "Design", 2, [], true),
      task("B", "Process Map", "Design", 2, ["A"], false),
      task("C", "Technical Design", "Design", 3, ["A"], true),
      task("D", "Database Build", "Development", 4, ["C"], true),
      task("E", "Interface Build", "Development", 3, ["C"], false),
      task("F", "Migration Prep", "Development", 2, ["B", "C"], false),
      task("G", "System Test", "Testing", 3, ["D", "E"], true),
      task("H", "Migration Test", "Testing", 2, ["F"], false),
      task("I", "Readiness Review", "Stakeholder", 1, ["G", "H"], true),
      task("J", "Deployment", "Deployment", 2, ["I"], true),
      task("K", "Hypercare", "Deployment", 1, ["J"], true),
      task("L", "Lessons Learned", "Stakeholder", 1, ["K"], false)
    ]),
    track(8, "Enterprise Pilot", "Hard", [
      task("A", "Business Case", "Stakeholder", 2, [], false),
      task("B", "Requirements", "Design", 3, [], true),
      task("C", "Design Review", "Design", 2, ["B"], true),
      task("D", "Platform Build", "Development", 4, ["C"], true),
      task("E", "Reporting Build", "Development", 2, ["C"], false),
      task("F", "Security Build", "Development", 3, ["C"], false),
      task("G", "Functional Test", "Testing", 3, ["D", "E"], true),
      task("H", "Security Test", "Testing", 2, ["F"], false),
      task("I", "Pilot Briefing", "Stakeholder", 1, ["A", "G"], false),
      task("J", "Pilot Deploy", "Deployment", 2, ["G", "H"], true),
      task("K", "Pilot Review", "Stakeholder", 1, ["I", "J"], true),
      task("L", "Scale Decision", "Stakeholder", 1, ["K"], true),
      task("M", "Archive Plan", "Deployment", 1, ["J"], false)
    ]),
    track(9, "Critical Cutover", "Hard+", [
      task("A", "Scope Baseline", "Design", 2, [], true),
      task("B", "Network Plan", "Design", 2, ["A"], true),
      task("C", "Data Model", "Design", 3, ["B"], true),
      task("D", "Core Services", "Development", 4, ["C"], true),
      task("E", "Admin Portal", "Development", 2, ["C"], false),
      task("F", "Mobile Sync", "Development", 3, ["C"], false),
      task("G", "Data Load", "Development", 2, ["D"], true),
      task("H", "System Test", "Testing", 3, ["D", "E", "F"], false),
      task("I", "Data Test", "Testing", 2, ["G"], true),
      task("J", "Operational Readiness", "Stakeholder", 1, ["H", "I"], true),
      task("K", "Cutover Rehearsal", "Deployment", 2, ["J"], true),
      task("L", "Go Live", "Deployment", 1, ["K"], true),
      task("M", "Comms Pack", "Stakeholder", 1, ["B"], false),
      task("N", "Support Handover", "Stakeholder", 1, ["L", "M"], false)
    ]),
    track(10, "Portfolio Sync", "Expert", [
      task("A", "Portfolio Intake", "Stakeholder", 1, [], false),
      task("B", "Project Charter", "Design", 2, [], true),
      task("C", "Dependency Workshop", "Design", 3, ["B"], true),
      task("D", "Architecture Board", "Design", 2, ["C"], true),
      task("E", "Component Alpha", "Development", 4, ["D"], true),
      task("F", "Component Beta", "Development", 3, ["D"], false),
      task("G", "Component Gamma", "Development", 2, ["D"], false),
      task("H", "Integration Hub", "Development", 3, ["E", "F", "G"], true),
      task("I", "Test Design", "Testing", 1, ["C"], false),
      task("J", "Integrated Test", "Testing", 3, ["H", "I"], true),
      task("K", "Stakeholder UAT", "Stakeholder", 2, ["A", "J"], true),
      task("L", "Deployment Prep", "Deployment", 2, ["J"], false),
      task("M", "Production Release", "Deployment", 1, ["K", "L"], true),
      task("N", "Closeout", "Stakeholder", 1, ["M"], true),
      task("O", "Metrics Pack", "Stakeholder", 1, ["J"], false)
    ]),
    track(11, "Recovery Plan", "Expert+", [
      task("A", "Issue Triage", "Stakeholder", 1, [], true),
      task("B", "Recovery Scope", "Design", 2, ["A"], true),
      task("C", "Replan Network", "Design", 3, ["B"], true),
      task("D", "Design Fix", "Design", 2, ["C"], false),
      task("E", "Backend Repair", "Development", 4, ["C"], true),
      task("F", "Frontend Repair", "Development", 3, ["D"], false),
      task("G", "Data Repair", "Development", 3, ["C"], false),
      task("H", "Integration Repair", "Development", 3, ["E", "F", "G"], true),
      task("I", "Smoke Test", "Testing", 1, ["F"], false),
      task("J", "Regression Test", "Testing", 3, ["H", "I"], true),
      task("K", "Performance Test", "Testing", 2, ["H"], false),
      task("L", "Change Approval", "Stakeholder", 1, ["J", "K"], true),
      task("M", "Rollback Plan", "Deployment", 1, ["C"], false),
      task("N", "Recovery Deploy", "Deployment", 2, ["L", "M"], true),
      task("O", "Stabilisation", "Deployment", 2, ["N"], true),
      task("P", "Executive Report", "Stakeholder", 1, ["O"], false)
    ]),
    track(12, "Enterprise Delivery Network", "Master", [
      task("A", "Executive Charter", "Stakeholder", 1, [], true),
      task("B", "Requirements Wave", "Design", 3, ["A"], true),
      task("C", "UX Blueprint", "Design", 2, ["B"], false),
      task("D", "Data Architecture", "Design", 3, ["B"], false),
      task("E", "Solution Architecture", "Design", 4, ["B"], true),
      task("F", "API Foundation", "Development", 4, ["E"], true),
      task("G", "Frontend Foundation", "Development", 3, ["C", "E"], false),
      task("H", "Data Pipeline", "Development", 4, ["D", "E"], false),
      task("I", "Security Layer", "Development", 3, ["E"], false),
      task("J", "Integration Core", "Development", 4, ["F", "G", "H"], true),
      task("K", "Analytics Module", "Development", 2, ["H"], false),
      task("L", "Training Content", "Stakeholder", 2, ["C"], false),
      task("M", "System Test", "Testing", 3, ["J", "I"], true),
      task("N", "Analytics Test", "Testing", 2, ["K"], false),
      task("O", "Security Test", "Testing", 2, ["I"], false),
      task("P", "UAT Cycle", "Stakeholder", 3, ["M", "L", "N"], true),
      task("Q", "Operational Readiness", "Stakeholder", 2, ["P", "O"], true),
      task("R", "Migration Rehearsal", "Deployment", 2, ["H", "M"], false),
      task("S", "Deployment Automation", "Deployment", 2, ["J"], false),
      task("T", "Release Candidate", "Deployment", 2, ["Q", "R", "S"], true),
      task("U", "Comms Launch", "Stakeholder", 1, ["Q"], false),
      task("V", "Production Go Live", "Deployment", 1, ["T", "U"], true),
      task("W", "Hypercare", "Deployment", 2, ["V"], true),
      task("X", "Benefits Review", "Stakeholder", 1, ["W"], true)
    ])
  ];
}

function track(trackNumber, title, difficulty, tasks) {
  return { trackNumber, title, difficulty, tasks };
}

function task(id, name, lane, duration, dependencies, isCritical) {
  return { id, name, lane, duration, dependencies, isCritical, float: isCritical ? 0 : 1 };
}

function populateTrackSelector() {
  trackSelect.innerHTML = campaignTracks
    .map((item) => `<option value="${item.trackNumber}">Track ${item.trackNumber}: ${item.title}</option>`)
    .join("");
}

function showTrackPreview(trackNumber) {
  startScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");
  postMortem.classList.add("hidden");
  stopGameLoop();

  const selectedTrack = campaignTracks.find((item) => item.trackNumber === trackNumber);
  pendingRun = {
    mode: "Track",
    seed: "",
    queue: [createPlayableTrack(selectedTrack)],
    queueIndex: 0,
    selectedTrackNumbers: [trackNumber]
  };

  renderPreview(pendingRun.queue[0], "Track Preview", "");
  updatePreviewDashboard(pendingRun.queue[0], `Track ${trackNumber} Preview`);
}

async function showDailyPreview() {
  startScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");
  postMortem.classList.add("hidden");
  stopGameLoop();

  const daily = await getDailySeedData();
  const selectedTracks = selectDailyTracks(daily.seed);
  pendingRun = {
    mode: "Daily Sprint",
    seed: daily.seed,
    dailyDate: daily.dateString,
    queue: selectedTracks.map(createPlayableTrack),
    queueIndex: 0,
    selectedTrackNumbers: selectedTracks.map((item) => item.trackNumber)
  };

  const intro = `
    <div class="preview-meta">
      <span>Daily Date: ${daily.dateString}</span>
      <span>Daily Sprint Seed: ${daily.seed}</span>
      <span>Selected Tracks: ${pendingRun.selectedTrackNumbers.map((number) => `Track ${number}`).join(", ")}</span>
    </div>
  `;
  renderPreview(pendingRun.queue[0], "Daily Sprint Preview", intro);
  updatePreviewDashboard(
    pendingRun.queue[0],
    `Daily Preview ${pendingRun.selectedTrackNumbers.map((number) => `T${number}`).join("/")}`
  );
}

function renderPreview(trackData, heading, extraHtml) {
  const criticalIds = trackData.tasks.filter((item) => item.isCritical).map((item) => item.id);
  previewPanel.innerHTML = `
    <h2>${heading}: Track ${trackData.trackNumber} - ${trackData.title}</h2>
    ${extraHtml}
    <div class="preview-meta">
      <span>Difficulty: ${trackData.difficulty}</span>
      <span>Tasks: ${trackData.tasks.length}</span>
      <span>Critical Path: ${criticalIds.join(" -> ")}</span>
    </div>
    <p>Study the network before playing. Complete dependencies first. Critical path tasks are gold.</p>
    <table class="preview-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Task</th>
          <th>Lane</th>
          <th>Duration</th>
          <th>Dependencies</th>
          <th>Critical</th>
          <th>Float</th>
        </tr>
      </thead>
      <tbody>
        ${trackData.tasks.map((item) => `
          <tr>
            <td>${item.id}</td>
            <td>${item.name}</td>
            <td>${item.lane}</td>
            <td>${item.duration}</td>
            <td>${item.dependencies.length ? item.dependencies.join(", ") : "None"}</td>
            <td>${item.isCritical ? "Yes" : "No"}</td>
            <td>${item.float}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
    <div class="preview-actions">
      <button id="backToStartButton" type="button">Back</button>
      <button id="beginRunButton" type="button">Begin Run</button>
    </div>
  `;
  previewPanel.classList.remove("hidden");
  setFeedback("Preview the CPM network, then begin the run.", "");
  drawEmptyBoard();
}

function beginPendingRun() {
  if (!pendingRun) {
    return;
  }

  const totalCritical = pendingRun.queue.reduce((sum, item) => {
    return sum + item.tasks.filter((taskItem) => taskItem.isCritical).length;
  }, 0);

  game = {
    mode: pendingRun.mode,
    seed: pendingRun.seed,
    dailyDate: pendingRun.dailyDate || "",
    queue: pendingRun.queue,
    queueIndex: 0,
    selectedTrackNumbers: pendingRun.selectedTrackNumbers,
    score: 0,
    xp: 0,
    delay: 0,
    violations: 0,
    completed: new Set(),
    hitSequence: [],
    perfectCount: 0,
    earlyCount: 0,
    lateCount: 0,
    floatExploitedCount: 0,
    criticalCorrectCount: 0,
    totalCritical,
    earnedBadges: [],
    running: true,
    tasks: []
  };

  previewPanel.classList.add("hidden");
  loadQueueTrack(0);
  runLoop();
}

function createPlayableTrack(sourceTrack) {
  return {
    ...sourceTrack,
    tasks: sourceTrack.tasks.map((item) => ({
      ...item,
      float: item.isCritical ? 0 : randomInt(1, 4)
    }))
  };
}

function loadQueueTrack(queueIndex) {
  const trackData = game.queue[queueIndex];
  game.queueIndex = queueIndex;
  game.completed = new Set();
  game.tasks = prepareTasks(trackData);
  setFeedback(`TRACK ${trackData.trackNumber}: ${trackData.title}`, "");
  updateDashboard();
}

function prepareTasks(trackData) {
  return trackData.tasks.map((taskItem, index) => {
    const laneIndex = lanes.indexOf(taskItem.lane);
    return {
      ...taskItem,
      x: canvas.width + 140 + index * 315 + laneIndex * 34,
      y: 80 + laneIndex * 108,
      width: 178,
      height: 74,
      speed: 0.74 + Math.min(trackData.trackNumber, 12) * 0.012,
      completed: false
    };
  });
}

function runLoop() {
  stopGameLoop();

  function frame() {
    if (!game || !game.running) {
      return;
    }

    updateTasks();
    drawGame();
    animationId = requestAnimationFrame(frame);
  }

  frame();
}

function stopGameLoop() {
  cancelAnimationFrame(animationId);
  animationId = null;
}

function updateTasks() {
  game.tasks.forEach((taskItem) => {
    if (!taskItem.completed) {
      taskItem.x -= taskItem.speed;
      if (taskItem.x < -taskItem.width) {
        taskItem.x = canvas.width + 160;
      }
    }
  });
}

function drawGame() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBackground();
  drawLanes();
  drawHitZone();
  drawDependencyArrows();
  game.tasks.forEach(drawTaskBlock);
}

function drawEmptyBoard() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBackground();
  drawLanes();
  drawHitZone();
}

function drawBackground() {
  ctx.fillStyle = "#08101f";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "rgba(93, 234, 255, 0.09)";
  ctx.lineWidth = 1;
  for (let x = 0; x < canvas.width; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
}

function drawLanes() {
  lanes.forEach((lane, index) => {
    const y = 48 + index * 108;
    ctx.fillStyle = index % 2 === 0 ? "rgba(255,255,255,0.025)" : "rgba(93,234,255,0.035)";
    ctx.fillRect(0, y, canvas.width, 96);

    ctx.strokeStyle = "rgba(93,234,255,0.18)";
    ctx.strokeRect(0, y, canvas.width, 96);

    ctx.fillStyle = "#95a7bf";
    ctx.font = "700 18px Segoe UI, Arial";
    ctx.fillText(lane, 20, y + 56);
  });
}

function drawHitZone() {
  ctx.save();
  ctx.strokeStyle = "#5deaff";
  ctx.lineWidth = 3;
  ctx.shadowBlur = 22;
  ctx.shadowColor = "rgba(93,234,255,0.8)";
  ctx.beginPath();
  ctx.moveTo(hitZoneX, 36);
  ctx.lineTo(hitZoneX, canvas.height - 30);
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.fillStyle = "#5deaff";
  ctx.font = "900 15px Segoe UI, Arial";
  ctx.fillText("HIT ZONE", hitZoneX - 38, 28);
  ctx.restore();
}

function drawDependencyArrows() {
  game.tasks.forEach((taskItem) => {
    taskItem.dependencies.forEach((dependencyId) => {
      const dependency = game.tasks.find((item) => item.id === dependencyId);
      if (!dependency || !canDrawArrow(dependency) || !canDrawArrow(taskItem)) {
        return;
      }

      drawArrow(
        dependency.x + dependency.width,
        dependency.y + dependency.height / 2,
        taskItem.x,
        taskItem.y + taskItem.height / 2
      );
    });
  });
}

function canDrawArrow(taskItem) {
  return taskItem.completed || (taskItem.x + taskItem.width > 0 && taskItem.x < canvas.width);
}

function drawArrow(startX, startY, endX, endY) {
  const headSize = 9;
  const angle = Math.atan2(endY - startY, endX - startX);

  ctx.save();
  ctx.strokeStyle = "rgba(93,234,255,0.74)";
  ctx.fillStyle = "rgba(93,234,255,0.86)";
  ctx.lineWidth = 2;
  ctx.shadowBlur = 10;
  ctx.shadowColor = "rgba(93,234,255,0.58)";

  ctx.beginPath();
  ctx.moveTo(startX, startY);
  ctx.lineTo(endX, endY);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(endX, endY);
  ctx.lineTo(endX - headSize * Math.cos(angle - Math.PI / 6), endY - headSize * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(endX - headSize * Math.cos(angle + Math.PI / 6), endY - headSize * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawTaskBlock(taskItem) {
  const alpha = taskItem.completed ? 0.38 : 1;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.shadowBlur = 18;
  ctx.shadowColor = taskItem.isCritical ? "rgba(255,212,71,0.58)" : "rgba(64,255,159,0.42)";
  ctx.fillStyle = taskItem.isCritical ? "#ffd447" : "#35d98b";
  roundedRect(taskItem.x, taskItem.y, taskItem.width, taskItem.height, 10);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = taskItem.isCritical ? "#fff2a0" : "#9fffd0";
  ctx.lineWidth = 2;
  roundedRect(taskItem.x, taskItem.y, taskItem.width, taskItem.height, 10);
  ctx.stroke();

  if (!taskItem.isCritical) {
    drawFloatBuffer(taskItem);
  }

  ctx.fillStyle = "#08101f";
  ctx.font = "900 15px Segoe UI, Arial";
  ctx.fillText(`${taskItem.id}: ${taskItem.name}`, taskItem.x + 10, taskItem.y + 21);
  ctx.font = "700 12px Segoe UI, Arial";
  ctx.fillText(`Duration: ${taskItem.duration}d`, taskItem.x + 10, taskItem.y + 42);
  ctx.fillText(`Deps: ${taskItem.dependencies.length ? taskItem.dependencies.join(",") : "None"}`, taskItem.x + 10, taskItem.y + 60);

  if (taskItem.completed) {
    ctx.fillStyle = "rgba(8,16,31,0.76)";
    ctx.fillRect(taskItem.x, taskItem.y, taskItem.width, taskItem.height);
    ctx.fillStyle = "#40ff9f";
    ctx.font = "900 23px Segoe UI, Arial";
    ctx.fillText("CHECKED", taskItem.x + 34, taskItem.y + 46);
  }

  ctx.restore();
}

function drawFloatBuffer(taskItem) {
  const maxHeight = taskItem.height - 16;
  const bufferHeight = Math.max(12, (taskItem.float / 4) * maxHeight);
  const bufferY = taskItem.y + taskItem.height - 8 - bufferHeight;

  ctx.fillStyle = "rgba(8,16,31,0.24)";
  ctx.fillRect(taskItem.x + taskItem.width - 34, taskItem.y + 8, 22, maxHeight);
  ctx.fillStyle = "rgba(64,255,159,0.75)";
  ctx.fillRect(taskItem.x + taskItem.width - 34, bufferY, 22, bufferHeight);
  ctx.fillStyle = "#08101f";
  ctx.font = "900 10px Segoe UI, Arial";
  ctx.fillText(`F${taskItem.float}`, taskItem.x + taskItem.width - 32, taskItem.y + taskItem.height - 10);
}

function handleCanvasClick(event) {
  if (!game || !game.running) {
    return;
  }

  unlockAudio();
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const x = (event.clientX - rect.left) * scaleX;
  const y = (event.clientY - rect.top) * scaleY;
  const taskItem = game.tasks.find((item) => isInsideTask(x, y, item));

  if (!taskItem || taskItem.completed) {
    return;
  }

  if (!dependenciesComplete(taskItem)) {
    recordViolation();
  } else {
    completeTask(taskItem);
  }

  updateDashboard();
  drawGame();
  checkEndCondition();
}

function isInsideTask(x, y, taskItem) {
  return x >= taskItem.x && x <= taskItem.x + taskItem.width && y >= taskItem.y && y <= taskItem.y + taskItem.height;
}

function dependenciesComplete(taskItem) {
  return taskItem.dependencies.every((dependency) => game.completed.has(dependency));
}

function completeTask(taskItem) {
  const timing = getTiming(taskItem);
  taskItem.completed = true;
  game.completed.add(taskItem.id);
  game.hitSequence.push(taskItem.id);

  if (taskItem.isCritical) {
    game.criticalCorrectCount += 1;
  }

  if (!taskItem.isCritical && taskItem.float > 0 && timing.delay === 0) {
    game.floatExploitedCount += 1;
  }

  if (timing.state === "perfect") {
    game.perfectCount += 1;
  } else if (timing.state === "early") {
    game.earlyCount += 1;
  } else if (timing.state === "late") {
    game.lateCount += 1;
  }

  game.xp += timing.xp + taskItem.duration * 10;
  game.score += timing.score + (taskItem.isCritical ? 70 : 35);
  game.delay += timing.delay;
  setFeedback(timing.label, timing.state);
  playSound(timing.state);
}

function getTiming(taskItem) {
  const centerX = taskItem.x + taskItem.width / 2;
  const distance = Math.abs(centerX - hitZoneX);

  if (distance <= 18) {
    return { label: "PERFECT", state: "perfect", xp: 80, score: 190, delay: 0 };
  }

  if (distance <= 45) {
    return { label: "CORRECT", state: "correct", xp: 55, score: 135, delay: 0 };
  }

  if (centerX > hitZoneX) {
    return { label: "EARLY", state: "early", xp: 40, score: 95, delay: 0 };
  }

  return { label: "LATE", state: "late", xp: 25, score: 60, delay: distance > 85 ? 1 : 0 };
}

function recordViolation() {
  game.delay += 2;
  game.violations += 1;
  game.score -= 75;
  setFeedback("DEPENDENCY VIOLATION", "violation");
  playSound("violation");
}

function checkEndCondition() {
  if (game.completed.size !== game.tasks.length) {
    return;
  }

  const currentTrack = game.queue[game.queueIndex];
  markTrackCompleted(currentTrack.trackNumber);

  if (game.mode === "Daily Sprint" && game.queueIndex < game.queue.length - 1) {
    loadQueueTrack(game.queueIndex + 1);
    return;
  }

  endGame();
}

function endGame() {
  game.running = false;
  stopGameLoop();
  playSound("complete");
  awardBadges();

  if (game.mode === "Daily Sprint") {
    showDailyResult();
  } else {
    showTrackResult();
  }
}

function showTrackResult() {
  const currentTrack = game.queue[0];
  lastResult = buildResult("TRACK COMPLETE", currentTrack.trackNumber);
  postMortem.innerHTML = buildPostMortemHtml("Result: TRACK COMPLETE", lastResult, true);
  postMortem.classList.remove("hidden");
  setFeedback("TRACK COMPLETE", "complete");
}

function showDailyResult() {
  lastResult = buildResult("DAILY SPRINT COMPLETE", game.selectedTrackNumbers.join("|"));
  saveDailyLeaderboard(lastResult);
  postMortem.innerHTML = buildPostMortemHtml("DAILY SPRINT COMPLETE", lastResult, false) + buildLeaderboardHtml();
  postMortem.classList.remove("hidden");
  setFeedback("DAILY SPRINT COMPLETE", "complete");
}

function buildResult(result, trackNumber) {
  const accuracy = getCriticalPathAccuracy();
  return {
    mode: game.mode,
    trackNumber,
    score: game.score,
    xp: game.xp,
    totalDelay: game.delay,
    dependencyViolations: game.violations,
    completedTasks: game.hitSequence.length,
    criticalPathAccuracy: accuracy,
    hitSequence: game.hitSequence.join(" -> "),
    optimalSequence: getOptimalSequenceForRun().join(" -> "),
    floatExploitedCount: game.floatExploitedCount,
    perfectCount: game.perfectCount,
    earlyCount: game.earlyCount,
    lateCount: game.lateCount,
    earnedBadges: game.earnedBadges.join(" | ") || "None",
    result,
    dailySeed: game.seed || "",
    dailyDate: game.dailyDate || ""
  };
}

function buildPostMortemHtml(title, result, includeNextTrack) {
  const nextTrack = Number(result.trackNumber) + 1;
  const nextButton = includeNextTrack && nextTrack <= campaignTracks.length
    ? `<button id="nextTrackButton" data-next-track="${nextTrack}" type="button">Next Track</button>`
    : "";

  return `
    <h2>${title}</h2>
    <div class="post-grid">
      <div><span>Final Score</span><strong>${result.score}</strong></div>
      <div><span>Total XP</span><strong>${result.xp}</strong></div>
      <div><span>Total Delay</span><strong>${result.totalDelay} days</strong></div>
      <div><span>Dependency Violations</span><strong>${result.dependencyViolations}</strong></div>
      <div><span>Critical Path Accuracy</span><strong>${result.criticalPathAccuracy}%</strong></div>
      <div><span>Float Exploited Count</span><strong>${result.floatExploitedCount}</strong></div>
      <div><span>PERFECT Count</span><strong>${result.perfectCount}</strong></div>
      <div><span>EARLY Count</span><strong>${result.earlyCount}</strong></div>
      <div><span>LATE Count</span><strong>${result.lateCount}</strong></div>
      <div><span>Result</span><strong>${result.result}</strong></div>
      <div class="wide-field"><span>Hit Sequence</span><strong>${result.hitSequence || "None"}</strong></div>
      <div class="wide-field"><span>Optimal Sequence</span><strong>${result.optimalSequence}</strong></div>
      <div class="wide-field"><span>Earned Badges</span><strong>${result.earnedBadges}</strong></div>
      ${result.dailyDate ? `<div><span>Daily Date</span><strong>${result.dailyDate}</strong></div>` : ""}
      ${result.dailySeed ? `<div><span>Daily Sprint Seed</span><strong>${result.dailySeed}</strong></div>` : ""}
    </div>
    <div class="export-row">
      ${nextButton}
      <button id="exportResultButton" type="button">Export Result</button>
    </div>
  `;
}

function getCriticalPathAccuracy() {
  if (!game.totalCritical) {
    return 0;
  }

  return Math.round((game.criticalCorrectCount / game.totalCritical) * 100);
}

function getOptimalSequenceForRun() {
  return game.queue.flatMap((trackData) => trackData.tasks.map((taskItem) => taskItem.id));
}

function updateDashboard() {
  if (!game) {
    scoreValue.textContent = "0";
    xpValue.textContent = "0";
    delayValue.textContent = "0 days";
    violationValue.textContent = "0";
    completedValue.textContent = "0/0";
    modeValue.textContent = "Track";
    timingValue.textContent = "P0 E0 L0";
    updateProfileStats();
    return;
  }

  const currentTrack = game.queue[game.queueIndex];
  scoreValue.textContent = game.score;
  xpValue.textContent = game.xp;
  delayValue.textContent = `${game.delay} days`;
  violationValue.textContent = game.violations;
  completedValue.textContent = `${game.completed.size}/${game.tasks.length}`;
  modeValue.textContent = game.mode === "Daily Sprint"
    ? `Daily ${game.queueIndex + 1}/3 (${game.seed})`
    : `Track ${currentTrack.trackNumber}`;
  timingValue.textContent = `P${game.perfectCount} E${game.earlyCount} L${game.lateCount}`;
  updateProfileStats();
}

function updatePreviewDashboard(trackData, modeLabel) {
  scoreValue.textContent = "0";
  xpValue.textContent = "0";
  delayValue.textContent = "0 days";
  violationValue.textContent = "0";
  completedValue.textContent = `0/${trackData.tasks.length}`;
  modeValue.textContent = modeLabel;
  timingValue.textContent = "P0 E0 L0";
  updateProfileStats();
}

function setFeedback(message, state) {
  feedback.textContent = message;
  feedback.className = `feedback ${state}`;
}

function resetEverything() {
  stopGameLoop();
  game = null;
  pendingRun = null;
  lastResult = null;
  postMortem.classList.add("hidden");
  previewPanel.classList.add("hidden");
  gameScreen.classList.add("hidden");
  startScreen.classList.remove("hidden");
  randomTestResult.textContent = "";
  setFeedback("Click tasks only after dependencies are complete.", "");
  updateDashboard();
}

function runNfrRandomTest() {
  const selectedTrack = campaignTracks.find((item) => item.trackNumber === Number(trackSelect.value));
  const runs = 5;
  let perfectHits = 0;
  let totalHits = 0;

  for (let run = 0; run < runs; run += 1) {
    selectedTrack.tasks.forEach((taskItem) => {
      const simulatedCenterX = Math.random() * canvas.width;
      const simulatedTask = {
        ...taskItem,
        x: simulatedCenterX - 89,
        width: 178
      };
      const timing = getTiming(simulatedTask);

      if (timing.state === "perfect") {
        perfectHits += 1;
      }

      totalHits += 1;
    });
  }

  const perfectRate = totalHits ? Math.round((perfectHits / totalHits) * 100) : 0;
  const passed = perfectRate <= 30;
  randomTestResult.innerHTML = `
    <strong>Random Test Runs:</strong> ${runs}<br>
    <strong>PERFECT Rate:</strong> ${perfectRate}%<br>
    <strong>NFR Target:</strong> &lt;=30%<br>
    <strong>Result:</strong> <span class="${passed ? "pass" : "fail"}">${passed ? "PASS" : "FAIL"}</span>
  `;
}

function exportResultCsv() {
  if (!lastResult) {
    return;
  }

  const headers = [
    "mode",
    "track_number",
    "score",
    "xp",
    "total_delay",
    "dependency_violations",
    "completed_tasks",
    "critical_path_accuracy",
    "hit_sequence",
    "optimal_sequence",
    "float_exploited_count",
    "perfect_count",
    "early_count",
    "late_count",
    "earned_badges",
    "result",
    "daily_seed"
  ];
  const values = [
    lastResult.mode,
    lastResult.trackNumber,
    lastResult.score,
    lastResult.xp,
    lastResult.totalDelay,
    lastResult.dependencyViolations,
    lastResult.completedTasks,
    lastResult.criticalPathAccuracy,
    lastResult.hitSequence,
    lastResult.optimalSequence,
    lastResult.floatExploitedCount,
    lastResult.perfectCount,
    lastResult.earlyCount,
    lastResult.lateCount,
    lastResult.earnedBadges,
    lastResult.result,
    lastResult.dailySeed
  ];
  const csv = `${headers.join(",")}\n${values.map(escapeCsvValue).join(",")}`;
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "deadline-dash-result.csv";
  link.click();
  URL.revokeObjectURL(url);
}

function awardBadges() {
  const earned = [];
  const accuracy = getCriticalPathAccuracy();

  if (game.violations === 0) {
    earned.push("Schedule Master");
  }

  if (accuracy === 100) {
    earned.push("Critical Path Pro");
  }

  if (game.floatExploitedCount >= 2) {
    earned.push("Float Exploiter");
  }

  if (getStoredArray(STORAGE.completedTracks).length >= 12) {
    earned.push("Gantt Guru");
  }

  if (game.mode === "Daily Sprint" && game.delay <= 5) {
    earned.push("Sprint Champion");
  }

  game.earnedBadges = earned;
  const stored = new Set(getStoredArray(STORAGE.badges));
  earned.forEach((badge) => stored.add(badge));
  localStorage.setItem(STORAGE.badges, JSON.stringify([...stored]));
  updateProfileStats();
}

function updateProfileStats() {
  badgeValue.textContent = getStoredArray(STORAGE.badges).length;
  campaignProgressValue.textContent = `${getStoredArray(STORAGE.completedTracks).length}/12`;
  campaignScoreValue.textContent = getCampaignTotalScore();
}

function markTrackCompleted(trackNumber) {
  const completedTracks = new Set(getStoredArray(STORAGE.completedTracks).map(Number));
  completedTracks.add(trackNumber);
  localStorage.setItem(STORAGE.completedTracks, JSON.stringify([...completedTracks]));

  if (game.mode === "Track") {
    const scores = getStoredObject(STORAGE.campaignScores);
    scores[trackNumber] = Math.max(Number(scores[trackNumber] || 0), game.score);
    localStorage.setItem(STORAGE.campaignScores, JSON.stringify(scores));
  }
}

function getCampaignTotalScore() {
  const scores = getStoredObject(STORAGE.campaignScores);
  return Object.values(scores).reduce((total, value) => total + Number(value || 0), 0);
}

function saveDailyLeaderboard(result) {
  const leaderboard = getStoredArray(STORAGE.leaderboard);
  leaderboard.push({
    name: "Eren",
    score: result.score,
    delay: result.totalDelay,
    violations: result.dependencyViolations,
    seed: result.dailySeed
  });

  leaderboard.sort((a, b) => a.delay - b.delay || b.score - a.score);
  localStorage.setItem(STORAGE.leaderboard, JSON.stringify(leaderboard.slice(0, 10)));
}

function buildLeaderboardHtml() {
  const leaderboard = getStoredArray(STORAGE.leaderboard);
  return `
    <div class="leaderboard-wrap">
      <h3>Leaderboard Top 10</h3>
      <table class="leaderboard-table">
        <thead>
          <tr>
            <th>Rank</th>
            <th>Name</th>
            <th>Score</th>
            <th>Delay</th>
            <th>Violations</th>
            <th>Date Seed</th>
          </tr>
        </thead>
        <tbody>
          ${leaderboard.map((entry, index) => `
            <tr>
              <td>${index + 1}</td>
              <td>${entry.name}</td>
              <td>${entry.score}</td>
              <td>${entry.delay}</td>
              <td>${entry.violations}</td>
              <td>${entry.seed}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function selectDailyTracks(seed) {
  const random = seededRandom(hashString(seed));
  const pool = [...campaignTracks];
  const selected = [];

  while (selected.length < 3) {
    const index = Math.floor(random() * pool.length);
    selected.push(pool.splice(index, 1)[0]);
  }

  selected.sort((a, b) => a.trackNumber - b.trackNumber);
  return selected;
}

function getDailyDateString() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

async function getDailySeedData() {
  const dateString = getDailyDateString();
  const hash = await sha256(dateString);
  return {
    dateString,
    seed: hash.slice(0, 16)
  };
}

async function sha256(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function seededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function hashString(text) {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function unlockAudio() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }

  if (audioContext.state === "suspended") {
    audioContext.resume();
  }
}

function playSound(type) {
  if (!audioContext) {
    return;
  }

  const soundMap = {
    perfect: [880, 0.13, "triangle"],
    correct: [660, 0.11, "sine"],
    early: [420, 0.09, "sine"],
    late: [260, 0.11, "sawtooth"],
    violation: [130, 0.18, "square"],
    complete: [740, 0.22, "triangle"]
  };
  const [frequency, duration, wave] = soundMap[type] || soundMap.correct;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const now = audioContext.currentTime;

  oscillator.type = wave;
  oscillator.frequency.setValueAtTime(frequency, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.18, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + duration + 0.02);
}

function getStoredArray(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getStoredObject(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key));
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function escapeCsvValue(value) {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function roundedRect(x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
}
