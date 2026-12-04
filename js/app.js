
import {
  getData,
  updateData,
  addActivity,
  resetData,
  saveData
} from "./storage.js";

import { initializeNavigation } from "./navigation.js";
import { renderDashboard } from "./dashboard.js";

import {
  initializeAutomation,
  renderIntegrations
} from "./automation.js";

let currentFilter = "all";

function notify(message) {
  const container = document.getElementById("toastContainer");
  const toast = document.createElement("div");

  toast.className = "toast";
  toast.textContent = message;

  container.append(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
}

function refreshApp() {
  renderDashboard();
  renderTasks();
  renderIntegrations();

  document.getElementById("taskTotal").textContent =
    `${getData().tasks.length} TASKS`;

  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// TASK MANAGEMENT

function renderTasks() {
  const container = document.getElementById("taskList");
  const data = getData();

  container.replaceChildren();

  const tasks = data.tasks.filter(task => {
    if (currentFilter === "pending") return !task.completed;
    if (currentFilter === "completed") return task.completed;
    return true;
  });

  if (!tasks.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "No tasks here. Add a task to get started.";
    container.append(empty);
    return;
  }

  tasks.forEach(task => {
    const item = document.createElement("div");
    item.className = `task-item ${task.completed ? "completed" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Complete ${task.text}`);

    checkbox.addEventListener("change", () => {
      updateData(data => {
        const target = data.tasks.find(t => t.id === task.id);
        if (target) target.completed = checkbox.checked;
      });

      addActivity(
        checkbox.checked
          ? `Completed task: ${task.text}`
          : `Reopened task: ${task.text}`,
        checkbox.checked ? "check-circle" : "rotate-ccw"
      );

      refreshApp();
    });

    const text = document.createElement("span");
    text.textContent = task.text;

    const remove = document.createElement("button");
    remove.className = "delete-button";
    remove.setAttribute("aria-label", "Delete task");

    const icon = document.createElement("i");
    icon.setAttribute("data-lucide", "trash-2");
    remove.append(icon);

    remove.addEventListener("click", () => {
      updateData(data => {
        data.tasks = data.tasks.filter(t => t.id !== task.id);
      });

      addActivity(`Deleted task: ${task.text}`, "trash-2");
      refreshApp();
    });

    item.append(checkbox, text, remove);
    container.append(item);
  });

  if (window.lucide) window.lucide.createIcons();
}

function initializeTasks() {
  const form = document.getElementById("taskForm");
  const input = document.getElementById("taskInput");

  form.addEventListener("submit", event => {
    event.preventDefault();

    const text = input.value.trim();
    if (!text) return;

    updateData(data => {
      data.tasks.unshift({
        id: crypto.randomUUID(),
        text,
        completed: false,
        createdAt: new Date().toISOString()
      });
    });

    addActivity(`Created task: ${text}`, "plus-circle");

    input.value = "";
    refreshApp();
    notify("Task added successfully.");
  });

  document.querySelectorAll(".filter-button").forEach(button => {
    button.addEventListener("click", () => {
      currentFilter = button.dataset.filter;

      document.querySelectorAll(".filter-button").forEach(item => {
        item.classList.toggle("active", item === button);
      });

      renderTasks();
    });
  });
}

// NOTES

function initializeNotes() {
  const input = document.getElementById("notesInput");
  const clearButton = document.getElementById("clearNotes");
  const status = document.getElementById("saveStatus");

  input.value = getData().notes;

  let saveTimeout;

  input.addEventListener("input", () => {
    status.textContent = "Saving...";

    clearTimeout(saveTimeout);

    saveTimeout = setTimeout(() => {
      updateData(data => {
        data.notes = input.value;
      });

      status.textContent = "Saved locally";
    }, 350);
  });

  clearButton.addEventListener("click", () => {
    if (!confirm("Clear all your saved notes?")) return;

    input.value = "";

    updateData(data => {
      data.notes = "";
    });

    status.textContent = "Notes cleared";
    notify("Notes cleared.");
  });
}

// SETTINGS

function initializeSettings() {
  const data = getData();

  const nameInput = document.getElementById("workspaceName");
  const themeSelect = document.getElementById("themeSelect");

  nameInput.value = data.settings.workspaceName;
  themeSelect.value = data.settings.theme;

  document.querySelector(".profile-info strong").textContent =
    data.settings.workspaceName;

  document.querySelector(".profile-info small").textContent =
    "Personal account";

  document.querySelector(".avatar").textContent =
    data.settings.workspaceName.charAt(0).toUpperCase() || "E";

  document.title = "ECHO — " + data.settings.workspaceName;

  applyTheme(data.settings.theme);

  nameInput.addEventListener("change", () => {
    const name = nameInput.value.trim() || "My Workspace";
    nameInput.value = name;

    updateData(data => {
      data.settings.workspaceName = name;
    });

    document.querySelector(".profile-info strong").textContent = name;
    document.querySelector(".avatar").textContent =
      name.charAt(0).toUpperCase();

    document.title = "ECHO — " + name;

    notify("Workspace name updated.");
  });

  themeSelect.addEventListener("change", () => {
    updateData(data => {
      data.settings.theme = themeSelect.value;
    });

    applyTheme(themeSelect.value);
    notify("Appearance updated.");
  });
}

function applyTheme(theme) {
  document.body.classList.toggle("light", theme === "light");
}

// EXPORT

function initializeExport() {
  document.getElementById("exportData").addEventListener("click", () => {
    const json = JSON.stringify(getData(), null, 2);

    const blob = new Blob([json], {
      type: "application/json"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "echo-workspace-backup.json";

    document.body.append(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);

    notify("Workspace backup exported.");
  });
}

// RESET

function initializeReset() {
  document.getElementById("resetData").addEventListener("click", () => {
    const confirmed = confirm(
      "Are you sure? This will permanently reset your locally saved ECHO workspace data."
    );

    if (!confirmed) return;

    resetData();

    document.getElementById("notesInput").value = "";
    document.getElementById("workspaceName").value = "My Workspace";
    document.getElementById("themeSelect").value = "dark";

    currentFilter = "all";

    document.querySelectorAll(".filter-button").forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.filter === "all"
      );
    });

    applyTheme("dark");

    document.querySelector(".profile-info strong").textContent =
      "My Workspace";

    document.querySelector(".avatar").textContent = "M";
    document.title = "ECHO — My Workspace";

    refreshApp();
    notify("Workspace has been reset.");
  });
}

// GLOBAL EVENTS

function initializeEvents() {
  document.getElementById("newTaskButton").addEventListener("click", () => {
    document.getElementById("workspace").classList.add("active");
    document.getElementById("dashboard").classList.remove("active");

    document.querySelectorAll(".nav-link").forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.page === "workspace"
      );
    });

    document.getElementById("pageName").textContent = "Workspace";

    document.getElementById("taskInput").focus();
  });

  window.addEventListener("echo:notify", event => {
    notify(event.detail.message);
  });

  window.addEventListener("echo:datachange", () => {
    renderDashboard();

    document.getElementById("taskTotal").textContent =
      `${getData().tasks.length} TASKS`;
  });

  window.addEventListener("echo:pagechange", () => {
    refreshApp();
  });
}

// INITIALIZATION

function initializeECHO() {
  initializeNavigation();
  initializeTasks();
  initializeNotes();
  initializeSettings();
  initializeExport();
  initializeReset();
  initializeAutomation();
  initializeEvents();

  refreshApp();

  if (window.lucide) {
    window.lucide.createIcons();
  }

  console.log("ECHO initialized successfully.");
}

initializeECHO();
