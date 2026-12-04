
import {
  getData,
  updateData,
  addActivity
} from "./storage.js";

const integrations = [
  {
    id: "gmail",
    name: "Gmail",
    symbol: "G",
    description: "Organize emails and design communication workflows.",
    category: "Communication"
  },
  {
    id: "google-calendar",
    name: "Google Calendar",
    symbol: "C",
    description: "Coordinate schedules, events and reminders.",
    category: "Productivity"
  },
  {
    id: "github",
    name: "GitHub",
    symbol: "GH",
    description: "Connect development projects and software workflows.",
    category: "Development"
  },
  {
    id: "notion",
    name: "Notion",
    symbol: "N",
    description: "Organize documents, notes and project information.",
    category: "Productivity"
  },
  {
    id: "slack",
    name: "Slack",
    symbol: "S",
    description: "Design communication and notification workflows.",
    category: "Communication"
  },
  {
    id: "drive",
    name: "Google Drive",
    symbol: "D",
    description: "Organize documents and cloud file workflows.",
    category: "Storage"
  }
];

function refreshAutomationUI() {
  renderAutomations();

  window.dispatchEvent(
    new CustomEvent("echo:datachange")
  );
}

function renderAutomations() {
  const container =
    document.getElementById("automationList");

  const data = getData();

  container.replaceChildren();

  if (!data.automations.length) {
    const empty = document.createElement("div");

    empty.className = "empty-state";
    empty.textContent =
      "No workflows created yet. Start by designing your first automation.";

    container.append(empty);
    return;
  }

  data.automations.forEach(workflow => {
    const card = document.createElement("article");
    card.className = "automation-card";

    const top = document.createElement("div");
    top.className = "automation-card-top";

    const iconBox = document.createElement("div");
    iconBox.className = "quick-icon";

    const icon = document.createElement("i");
    icon.setAttribute("data-lucide", "workflow");

    iconBox.append(icon);

    const remove = document.createElement("button");
    remove.className = "card-delete";
    remove.setAttribute("aria-label", "Delete workflow");

    const removeIcon = document.createElement("i");
    removeIcon.setAttribute("data-lucide", "trash-2");

    remove.append(removeIcon);

    remove.addEventListener("click", () => {
      if (!confirm("Delete this workflow?")) return;

      updateData(data => {
        data.automations = data.automations.filter(
          item => item.id !== workflow.id
        );
      });

      addActivity(
        `Deleted workflow: ${workflow.name}`,
        "trash-2"
      );

      refreshAutomationUI();
    });

    top.append(iconBox, remove);

    const title = document.createElement("h3");
    title.textContent = workflow.name;

    const description = document.createElement("p");
    description.textContent =
      "Workflow design saved in your workspace.";

    const details = document.createElement("div");
    details.className = "workflow-details";

    const trigger = document.createElement("span");
    trigger.textContent = `TRIGGER: ${workflow.trigger}`;

    const action = document.createElement("span");
    action.textContent = `ACTION: ${workflow.action}`;

    const status = document.createElement("span");
    status.className = "workflow-status";
    status.textContent = "DESIGN SAVED · NOT EXECUTING";

    details.append(trigger, action, status);

    card.append(top, title, description, details);

    container.append(card);
  });

  if (window.lucide) {
    window.lucide.createIcons();
  }
}

function initializeAutomation() {
  const overlay =
    document.getElementById("modalOverlay");

  const form =
    document.getElementById("automationForm");

  const openModal = () => {
    form.reset();

    overlay.classList.add("open");

    document.getElementById("automationName").focus();
  };

  const closeModal = () => {
    overlay.classList.remove("open");
  };

  document.getElementById("createAutomation")
    .addEventListener("click", openModal);

  document.getElementById("closeModal")
    .addEventListener("click", closeModal);

  document.getElementById("cancelModal")
    .addEventListener("click", closeModal);

  overlay.addEventListener("click", event => {
    if (event.target === overlay) {
      closeModal();
    }
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeModal();
    }
  });

  form.addEventListener("submit", event => {
    event.preventDefault();

    const name = document.getElementById("automationName")
      .value.trim();

    const trigger = document.getElementById("automationTrigger")
      .value;

    const action = document.getElementById("automationAction")
      .value;

    if (!name || !trigger || !action) return;

    updateData(data => {
      data.automations.unshift({
        id: crypto.randomUUID(),
        name,
        trigger,
        action,
        createdAt: new Date().toISOString()
      });
    });

    addActivity(
      `Created workflow: ${name}`,
      "workflow"
    );

    closeModal();
    refreshAutomationUI();

    window.dispatchEvent(
      new CustomEvent("echo:notify", {
        detail: {
          message: "Workflow saved successfully."
        }
      })
    );
  });

  renderAutomations();
}

function renderIntegrations() {
  const container =
    document.getElementById("integrationList");

  const data = getData();

  container.replaceChildren();

  integrations.forEach(service => {
    const connected =
      data.integrations.includes(service.id);

    const card = document.createElement("article");
    card.className = "integration-card";

    const top = document.createElement("div");
    top.className = "integration-card-top";

    const logo = document.createElement("div");
    logo.className = "integration-logo";
    logo.textContent = service.symbol;

    const category = document.createElement("span");
    category.className = "subtle-label";
    category.textContent = service.category.toUpperCase();

    top.append(logo, category);

    const title = document.createElement("h3");
    title.textContent = service.name;

    const description = document.createElement("p");
    description.textContent = service.description;

    const button = document.createElement("button");
    button.className = "secondary-button";

    button.textContent = connected
      ? "Remove preview"
      : "Preview connection";

    button.addEventListener("click", () => {
      updateData(data => {
        if (data.integrations.includes(service.id)) {
          data.integrations = data.integrations.filter(
            id => id !== service.id
          );
        } else {
          data.integrations.push(service.id);
        }
      });

      addActivity(
        `${connected ? "Removed" : "Added"} ${service.name} preview`,
        "blocks"
      );

      renderIntegrations();

      window.dispatchEvent(
        new CustomEvent("echo:datachange")
      );

      window.dispatchEvent(
        new CustomEvent("echo:notify", {
          detail: {
            message: connected
              ? "Integration preview removed."
              : "Integration preview added. Authentication is not connected yet."
          }
        })
      );
    });

    if (connected) {
      const label = document.createElement("div");

      label.className = "connected-label";
      label.textContent = "● PREVIEW ADDED";

      card.append(
        top,
        label,
        title,
        description,
        button
      );
    } else {
      card.append(
        top,
        title,
        description,
        button
      );
    }

    container.append(card);
  });
}

export {
  initializeAutomation,
  renderAutomations,
  renderIntegrations,
  refreshAutomationUI
};
