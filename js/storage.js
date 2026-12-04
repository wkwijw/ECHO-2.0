
const STORAGE_KEY = "echo_workspace_v1";

const defaultData = {
  tasks: [],
  automations: [],
  activities: [],
  notes: "",
  integrations: [],
  settings: {
    workspaceName: "My Workspace",
    theme: "dark"
  }
};

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return structuredClone(defaultData);

    const parsed = JSON.parse(saved);

    return {
      ...defaultData,
      ...parsed,
      settings: {
        ...defaultData.settings,
        ...(parsed.settings || {})
      },
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      automations: Array.isArray(parsed.automations) ? parsed.automations : [],
      activities: Array.isArray(parsed.activities) ? parsed.activities : [],
      integrations: Array.isArray(parsed.integrations) ? parsed.integrations : []
    };
  } catch (error) {
    console.error("ECHO storage error:", error);
    return structuredClone(defaultData);
  }
}

let appData = loadData();

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
    return true;
  } catch (error) {
    console.error("Could not save ECHO data:", error);
    return false;
  }
}

function getData() {
  return appData;
}

function updateData(callback) {
  callback(appData);
  saveData();
}

function addActivity(message, icon = "activity") {
  updateData(data => {
    data.activities.unshift({
      id: crypto.randomUUID(),
      message,
      icon,
      time: new Date().toISOString()
    });

    data.activities = data.activities.slice(0, 15);
  });
}

function resetData() {
  appData = structuredClone(defaultData);
  saveData();
}

export {
  getData,
  saveData,
  updateData,
  addActivity,
  resetData
};
