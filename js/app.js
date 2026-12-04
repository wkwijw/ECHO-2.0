
import {
  getData,
  updateData,
  addActivity,
  resetData,
  exportData
} from "./storage.js";

import { initializeNavigation } from "./navigation.js";
import { renderDashboard } from "./dashboard.js";

import {
  initializeAutomation,
  renderIntegrations
} from "./automation.js";

import { initializeVoice } from "./voice.js";

// ======================================
// NOTIFICATIONS
// ======================================

function notify(message) {

  const container =
    document.getElementById("toastContainer");

  const toast = document.createElement("div");

  toast.className = "toast";
  toast.textContent = message;

  container.append(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);

}

// ======================================
// THEME
// ======================================

function applyTheme(theme) {

  document.body.classList.toggle(
    "light",
    theme === "light"
  );

  const themeButton =
    document.getElementById("themeQuickToggle");

  themeButton.innerHTML = "";

  const icon = document.createElement("i");

  icon.setAttribute(
    "data-lucide",
    theme === "light" ? "sun" : "moon"
  );

  themeButton.append(icon);

  if (window.lucide) {
    window.lucide.createIcons();
  }

}

function initializeTheme() {

  const data = getData();

  const themeSelect =
    document.getElementById("themeSelect");

  const initialTheme =
    data.settings.theme || "dark";

  themeSelect.value = initialTheme;

  applyTheme(initialTheme);

  themeSelect.addEventListener("change", () => {

    const theme = themeSelect.value;

    updateData(data => {
      data.settings.theme = theme;
    });

    applyTheme(theme);

    notify("Appearance updated.");

  });

  document.getElementById("themeQuickToggle")
    .addEventListener("click", () => {

      const currentTheme =
        getData().settings.theme || "dark";

      const newTheme =
        currentTheme === "dark" ? "light" : "dark";

      updateData(data => {
        data.settings.theme = newTheme;
      });

      themeSelect.value = newTheme;

      applyTheme(newTheme);

      notify("Theme changed.");

    });

}

// ======================================
// PROFILE AND SETTINGS
// ======================================

function initializeSettings() {

  const data = getData();

  const nameInput =
    document.getElementById("workspaceName");

  const themeSelect =
    document.getElementById("themeSelect");

  nameInput.value =
    data.settings.workspaceName || "My Workspace";

  themeSelect.value =
    data.settings.theme || "dark";

  updateProfile();

  nameInput.addEventListener("change", () => {

    const name =
      nameInput.value.trim() || "My Workspace";

    nameInput.value = name;

    updateData(data => {
      data.settings.workspaceName = name;
    });

    updateProfile();

    notify("Workspace name updated.");

  });

}

function updateProfile() {

  const name =
    getData().settings.workspaceName || "My Workspace";

  document.querySelector(
    ".profile-info strong"
  ).textContent = name;

  document.querySelector(
    ".profile-info small"
  ).textContent = "Personal account";

  document.querySelector(
    ".avatar"
  ).textContent = name.charAt(0).toUpperCase();

  document.title = `ECHO — ${name}`;

}

// ======================================
// TASK MANAGEMENT
// ======================================

let currentFilter = "all";

function renderTasks() {

  const container =
    document.getElementById("taskList");

  const data = getData();

  container.replaceChildren();

  const tasks = data.tasks.filter(task => {

    if (currentFilter === "pending") {
      return !task.completed;
    }

    if (currentFilter === "completed") {
      return task.completed;
    }

    return true;

  });

  if (!tasks.length) {

    const empty = document.createElement("div");

    empty.className = "empty-state";

    empty.textContent =
      "No tasks here. Add a task to get started.";

    container.append(empty);

    return;

  }

  tasks.forEach(task => {

    const item = document.createElement("div");

    item.className =
      `task-item ${task.completed ? "completed" : ""}`;

    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";
    checkbox.checked = task.completed;

    checkbox.setAttribute(
      "aria-label",
      `Complete ${task.text}`
    );

    checkbox.addEventListener("change", () => {

      updateData(data => {

        const target = data.tasks.find(
          entry => entry.id === task.id
        );

        if (target) {
          target.completed = checkbox.checked;
        }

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

    remove.setAttribute(
      "aria-label",
      "Delete task"
    );

    const icon = document.createElement("i");

    icon.setAttribute("data-lucide", "trash-2");

    remove.append(icon);

    remove.addEventListener("click", () => {

      updateData(data => {

        data.tasks = data.tasks.filter(
          entry => entry.id !== task.id
        );

      });

      addActivity(
        `Deleted task: ${task.text}`,
        "trash-2"
      );

      refreshApp();

      notify("Task deleted.");

    });

    item.append(checkbox, text, remove);

    container.append(item);

  });

  if (window.lucide) {
    window.lucide.createIcons();
  }

}

function initializeTasks() {

  const form =
    document.getElementById("taskForm");

  const input =
    document.getElementById("taskInput");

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

    addActivity(
      `Created task: ${text}`,
      "plus-circle"
    );

    input.value = "";

    refreshApp();

    notify("Task added successfully.");

  });

  document.querySelectorAll(".filter-button")
    .forEach(button => {

      button.addEventListener("click", () => {

        currentFilter = button.dataset.filter;

        document.querySelectorAll(".filter-button")
          .forEach(item => {

            item.classList.toggle(
              "active",
              item === button
            );

          });

        renderTasks();

      });

    });

}

// ======================================
// NOTES
// ======================================

function initializeNotes() {

  const input =
    document.getElementById("notesInput");

  const clearButton =
    document.getElementById("clearNotes");

  const status =
    document.getElementById("saveStatus");

  input.value = getData().notes;

  let saveTimeout;

  input.addEventListener("input", () => {

    status.textContent = "Saving...";

    clearTimeout(saveTimeout);

    saveTimeout = setTimeout(() => {

      const saved = updateData(data => {
        data.notes = input.value;
      });

      status.textContent = saved
        ? "Saved locally"
        : "Could not save";

    }, 350);

  });

  clearButton.addEventListener("click", () => {

    if (!confirm("Clear all your saved notes?")) {
      return;
    }

    input.value = "";

    updateData(data => {
      data.notes = "";
    });

    status.textContent = "Notes cleared";

    addActivity("Cleared saved notes", "trash-2");

    notify("Notes cleared.");

  });

}

// ======================================
// DATA EXPORT
// ======================================

function initializeExport() {

  document.getElementById("exportData")
    .addEventListener("click", () => {

      const blob = new Blob(
        [exportData()],
        { type: "application/json" }
      );

      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = url;

      link.download = "echo-workspace-backup.json";

      document.body.append(link);

      link.click();

      link.remove();

      setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 1000);

      notify("Workspace backup exported.");

    });

}

// ======================================
// RESET
// ======================================

function initializeReset() {

  document.getElementById("resetData")
    .addEventListener("click", () => {

      const confirmed = confirm(
        "This will permanently reset your locally saved ECHO workspace. Continue?"
      );

      if (!confirmed) return;

      resetData();

      currentFilter = "all";

      document.getElementById("notesInput").value = "";

      document.getElementById("workspaceName").value =
        "My Workspace";

      document.getElementById("themeSelect").value =
        "dark";

      document.querySelectorAll(".filter-button")
        .forEach(button => {

          button.classList.toggle(
            "active",
            button.dataset.filter === "all"
          );

        });

      updateProfile();

      applyTheme("dark");

      document.getElementById("saveStatus").textContent =
        "Saved locally";

      refreshApp();

      notify("Workspace has been reset.");

    });

}

// ======================================
// GLOBAL EVENTS
// ======================================

function initializeEvents() {

  document.getElementById("newTaskButton")
    .addEventListener("click", () => {

      document.querySelector(
        '.nav-link[data-page="workspace"]'
      ).click();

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

// ======================================
// APPLICATION REFRESH
// ======================================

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

// ======================================
// INITIALIZE ECHO
// ======================================

function initializeECHO() {

  initializeNavigation();

  initializeTheme();

  initializeSettings();

  initializeTasks();

  initializeNotes();

  initializeExport();

  initializeReset();

  initializeAutomation();

  initializeEvents();

  initializeVoice();

  refreshApp();

  console.log(
    "ECHO initialized successfully."
  );

}

initializeECHO();
