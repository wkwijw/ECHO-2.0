
const STORAGE_KEY = "echo_workspace_v2";

const defaultData = {
  tasks: [],
  automations: [],
  activities: [],
  notes: "",
  integrations: [],
  settings: {
    workspaceName: "My Workspace",
    theme: "dark",
    voiceLanguage: "en-IN"
  }
};

function cloneDefaults() {
  return JSON.parse(JSON.stringify(defaultData));
}

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return cloneDefaults();

    const parsed = JSON.parse(saved);

    if (
      !parsed ||
      typeof parsed !== "object" ||
      Array.isArray(parsed)
    ) {
      throw new Error("Invalid workspace data");
    }

    return {
      ...defaultData,
      ...parsed,

      tasks: Array.isArray(parsed.tasks)
        ? parsed.tasks : [],

      automations: Array.isArray(parsed.automations)
        ? parsed.automations : [],

      activities: Array.isArray(parsed.activities)
        ? parsed.activities : [],

      integrations: Array.isArray(parsed.integrations)
        ? parsed.integrations : [],

      notes: typeof parsed.notes === "string"
        ? parsed.notes : "",

      settings: {
        ...defaultData.settings,
        ...(parsed.settings || {})
      }
    };

  } catch (error) {
    console.error("ECHO storage recovery:", error);
    return cloneDefaults();
  }
}

let appData = loadData();

function saveData() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(appData)
    );

    return true;

  } catch (error) {
    console.error("ECHO save error:", error);
    return false;
  }
}

function getData() {
  return appData;
}

function updateData(callback) {
  callback(appData);
  return saveData();
}

function addActivity(message, icon = "activity") {
  appData.activities.unshift({
    id: crypto.randomUUID(),
    message,
    icon,
    time: new Date().toISOString()
  });

  appData.activities = appData.activities.slice(0, 30);

  saveData();
}

function resetData() {
  appData = cloneDefaults();
  saveData();
}

function exportData() {
  return JSON.stringify(appData, null, 2);
}

function importData(json) {
  try {
    const imported = JSON.parse(json);

    if (
      !imported ||
      typeof imported !== "object" ||
      Array.isArray(imported)
    ) {
      throw new Error("Invalid backup format");
    }

    const valid = {
      ...defaultData,
      ...imported,

      tasks: Array.isArray(imported.tasks)
        ? imported.tasks : [],

      automations: Array.isArray(imported.automations)
        ? imported.automations : [],

      activities: Array.isArray(imported.activities)
        ? imported.activities : [],

      integrations: Array.isArray(imported.integrations)
        ? imported.integrations : [],

      settings: {
        ...defaultData.settings,
        ...(imported.settings || {})
      }
    };

    appData = valid;

    if (!saveData()) {
      throw new Error("Could not save imported data");
    }

    return true;

  } catch (error) {
    console.error("ECHO import error:", error);
    return false;
  }
}

export {
  getData,
  saveData,
  updateData,
  addActivity,
  resetData,
  exportData,
  importData
};
