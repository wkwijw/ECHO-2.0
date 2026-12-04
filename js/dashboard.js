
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

  const activityList =
    document.getElementById("activityList");

  activityList.replaceChildren();

  if (!data.activities.length) {
    const empty = document.createElement("div");

    empty.className = "empty-state";
    empty.textContent =
      "Your activity will appear here as you use ECHO.";

    activityList.append(empty);
    return;
  }

  data.activities.slice(0, 7).forEach(activity => {
    const item = document.createElement("div");
    item.className = "activity-item";

    const iconBox = document.createElement("div");
    iconBox.className = "activity-icon";

    const icon = document.createElement("i");

    icon.setAttribute(
      "data-lucide",
      activity.icon || "activity"
    );

    iconBox.append(icon);

    const textBox = document.createElement("div");
    textBox.className = "activity-text";

    const message = document.createElement("strong");
    message.textContent = activity.message;

    const time = document.createElement("small");

    const date = new Date(activity.time);

    time.textContent = Number.isNaN(date.getTime())
      ? "Previously"
      : date.toLocaleString();

    textBox.append(message, time);

    item.append(iconBox, textBox);
    activityList.append(item);
  });

  if (window.lucide) {
    window.lucide.createIcons();
  }
}

export { renderDashboard };
