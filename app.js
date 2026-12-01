const WARNING_DISTANCE_CM = 100;
const CRITICAL_DISTANCE_CM = 40;
const MAX_DISTANCE_CM = 400;
const HISTORY_LIMIT = 12;

const $ = (selector) => document.querySelector(selector);
const elements = {
  clock: $("#clock"),
  simulateButton: $("#simulate-button"),
  statusBanner: $("#status-banner"),
  statusSymbol: $("#status-symbol"),
  statusTitle: $("#status-title"),
  statusDescription: $("#status-description"),
  statusPill: $("#status-pill"),
  distanceValue: $("#distance-value"),
  distanceTrack: $("#distance-track"),
  floatValue: $("#float-value"),
  floatIndicator: $("#float-indicator"),
  floatCaption: $("#float-caption"),
  alarmValue: $("#alarm-value"),
  chart: $("#trend-chart"),
  chartLabels: $("#chart-labels"),
  activityBody: $("#activity-body"),
  clearLog: $("#clear-log"),
};

const history = [];
const activity = [];

function getRiskLevel(distanceCm, floatTriggered) {
  if (floatTriggered || distanceCm <= CRITICAL_DISTANCE_CM) return "critical";
  if (distanceCm <= WARNING_DISTANCE_CM) return "warning";
  return "normal";
}

function formatTime(date) {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function renderStatus(level, floatTriggered) {
  const copy = {
    normal: ["✓", "Conditions normal", "No warning thresholds have been reached.", "NORMAL", "Silent"],
    warning: ["!", "Water level warning", "Water is approaching the configured warning threshold.", "WARNING", "Warning stage"],
    critical: ["!", "Critical water level", floatTriggered ? "Float switch triggered — check the site immediately." : "Critical distance threshold reached — check the site immediately.", "CRITICAL", "Critical stage"],
  }[level];

  elements.statusBanner.dataset.level = level;
  elements.statusSymbol.textContent = copy[0];
  elements.statusTitle.textContent = copy[1];
  elements.statusDescription.textContent = copy[2];
  elements.statusPill.textContent = copy[3];
  elements.alarmValue.textContent = copy[4];
}

function renderChart() {
  if (!history.length) {
    elements.chart.innerHTML = "";
    elements.chartLabels.innerHTML = "";
    return;
  }

  const width = 600;
  const height = 200;
  const padding = 8;
  const x = (index) => history.length === 1
    ? width / 2
    : padding + (index / (HISTORY_LIMIT - 1)) * (width - padding * 2);
  const y = (value) => height - padding - (Math.min(MAX_DISTANCE_CM, Math.max(0, value)) / MAX_DISTANCE_CM) * (height - padding * 2);
  const points = history.map((reading, index) => `${x(index)},${y(reading.distanceCm)}`).join(" ");
  const thresholdY = y(WARNING_DISTANCE_CM);

  elements.chart.innerHTML = `
    <defs><linearGradient id="area-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#25c6b7" stop-opacity=".22"/><stop offset="100%" stop-color="#25c6b7" stop-opacity="0"/></linearGradient></defs>
    <line x1="0" y1="${thresholdY}" x2="${width}" y2="${thresholdY}" class="threshold-line" />
    <polygon points="${padding},${height} ${points} ${x(history.length - 1)},${height}" fill="url(#area-fill)" />
    <polyline points="${points}" class="trend-line" />
    ${history.map((reading, index) => `<circle cx="${x(index)}" cy="${y(reading.distanceCm)}" r="4" class="trend-point" />`).join("")}`;
  elements.chartLabels.innerHTML = history.map((reading) => `<span>${reading.time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>`).join("");
}

function renderActivity() {
  if (!activity.length) {
    elements.activityBody.innerHTML = '<tr class="empty-row"><td colspan="4">No readings yet. Choose “Simulate reading” to start the demo.</td></tr>';
    return;
  }
  elements.activityBody.innerHTML = activity.map((item) => `
    <tr><td class="mono">${item.time}</td><td>${item.event}</td><td>${item.details}</td>
    <td><span class="table-pill ${item.level}">${item.level.toUpperCase()}</span></td></tr>`).join("");
}

function addReading({ distanceCm, floatTriggered = false }) {
  const time = new Date();
  const level = getRiskLevel(distanceCm, floatTriggered);
  const reading = { distanceCm, floatTriggered, level, time };

  history.push(reading);
  if (history.length > HISTORY_LIMIT) history.shift();
  activity.unshift({
    time: formatTime(time),
    event: level === "normal" ? "Reading received" : `${level[0].toUpperCase()}${level.slice(1)} alert`,
    details: floatTriggered ? `Float switch active · ${distanceCm} cm` : `Water surface at ${distanceCm} cm`,
    level,
  });
  if (activity.length > 8) activity.pop();

  elements.distanceValue.textContent = distanceCm.toFixed(1);
  elements.distanceTrack.style.width = `${Math.max(3, ((MAX_DISTANCE_CM - distanceCm) / MAX_DISTANCE_CM) * 100)}%`;
  elements.floatValue.textContent = floatTriggered ? "TRIGGERED" : "Clear";
  elements.floatIndicator.className = `status-dot ${floatTriggered ? "danger" : "good"}`;
  elements.floatCaption.textContent = floatTriggered ? "Overflow switch active" : "No overflow detected";
  renderStatus(level, floatTriggered);
  renderChart();
  renderActivity();
}

function simulateReading() {
  // Generate a plausible demo series with a gentle drift and occasional variation.
  const previous = history.at(-1)?.distanceCm ?? 260;
  const drift = Math.random() < 0.72 ? -14 : 22;
  const distanceCm = Math.min(MAX_DISTANCE_CM, Math.max(18, previous + drift + (Math.random() * 18 - 9)));
  const floatTriggered = distanceCm <= CRITICAL_DISTANCE_CM && Math.random() > 0.35;
  addReading({ distanceCm: Number(distanceCm.toFixed(1)), floatTriggered });
}

function updateClock() {
  elements.clock.textContent = formatTime(new Date());
}

elements.simulateButton.addEventListener("click", simulateReading);
elements.clearLog.addEventListener("click", () => {
  activity.length = 0;
  renderActivity();
});

updateClock();
window.setInterval(updateClock, 1000);
