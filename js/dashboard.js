
import { getData } from "./storage.js";

function renderDashboard() {
  const data = getData();

  document.getElementById("taskCount").textContent =
    data.tasks.length;

  document.getElementById("automationCount").textContent =
    data.automations.length;

  document.getElementById("integrationCount").textContent =
    data.integrations.length;

  document.getElementById("currentDate").textContent =
    new Intl.DateTimeFormat("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(new Date());

  const activityList = document.getElementById("activityList");

  if (!data.activities.length) {
    activityList.innerHTML = `
      <div class="empty-state">
        Your activity will appear here as you use ECHO.
      </div>
    `;
    return;
  }

  activityList.replaceChildren();

  data.activities.slice(0, 6).forEach(activity => {
    const item = document.createElement("div");
    item.className = "activity-item";

    const iconBox = document.createElement("div");
    iconBox.className = "activity-icon";

    const icon = document.createElement("i");
    icon.setAttribute("data-lucide", activity.icon || "activity");
    iconBox.append(icon);

    const textBox = document.createElement("div");
    textBox.className = "activity-text";

    const message = document.createElement("strong");
    message.textContent = activity.message;

    const time = document.createElement("small");
    time.textContent = new Date(activity.time).toLocaleString();

    textBox.append(message, time);
    item.append(iconBox, textBox);
    activityList.append(item);
  });

  if (window.lucide) {
    window.lucide.createIcons();
  }
}

export { renderDashboard };
