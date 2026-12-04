
import {
  getData,
  updateData,
  addActivity
} from "./storage.js";

function initializeVoice() {

  const panel = document.getElementById("voicePanel");
  const toggle = document.getElementById("voiceToggle");
  const close = document.getElementById("closeVoice");

  const mic = document.getElementById("voiceMic");
  const send = document.getElementById("voiceSend");
  const stop = document.getElementById("voiceStop");

  const input = document.getElementById("voiceCommandInput");
  const messages = document.getElementById("voiceMessages");

  const status = document.getElementById("voiceStatus");
  const language = document.getElementById("voiceLanguage");

  const Recognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  const speechSupported =
    "speechSynthesis" in window &&
    "SpeechSynthesisUtterance" in window;

  let recognition = null;
  let listening = false;

  // OPEN AND CLOSE

  function openPanel() {
    panel.classList.add("open");
    panel.setAttribute("aria-hidden", "false");
    input.focus();
  }

  function closePanel() {
    panel.classList.remove("open");
    panel.setAttribute("aria-hidden", "true");
    stopListening();
  }

  toggle.addEventListener("click", () => {
    if (panel.classList.contains("open")) {
      closePanel();
    } else {
      openPanel();
    }
  });

  close.addEventListener("click", closePanel);

  // MESSAGE DISPLAY

  function addMessage(text, type = "assistant") {
    const message = document.createElement("div");

    message.className =
      `voice-message ${
        type === "user"
          ? "user-message"
          : "assistant-message"
      }`;

    message.textContent = text;

    messages.append(message);

    messages.scrollTop = messages.scrollHeight;

    return message;
  }

  // TEXT TO SPEECH

  function speak(text) {

    if (!speechSupported) {
      status.textContent = "Speech output unavailable";
      return;
    }

    window.speechSynthesis.cancel();

    const utterance =
      new SpeechSynthesisUtterance(text);

    utterance.lang = language.value;
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 1;

    utterance.onstart = () => {
      status.textContent = "ECHO is speaking...";
    };

    utterance.onend = () => {
      if (!listening) {
        status.textContent = "Ready to assist";
      }
    };

    utterance.onerror = () => {
      status.textContent = "Voice playback unavailable";
    };

    window.speechSynthesis.speak(utterance);
  }

  function respond(text, shouldSpeak = true) {
    addMessage(text, "assistant");

    if (shouldSpeak) {
      speak(text);
    }
  }

  // NAVIGATION

  function navigateTo(page) {
    const button = document.querySelector(
      `.nav-link[data-page="${page}"]`
    );

    if (!button) return false;

    button.click();

    return true;
  }

  // CREATE TASK

  function createTask(taskText) {

    const text = taskText.trim();

    if (!text) {
      return "Please tell me what task to create.";
    }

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

    window.dispatchEvent(
      new CustomEvent("echo:datachange")
    );

    return `Task created: ${text}`;
  }

  // COMPLETE TASK

  function completeTask(taskName) {

    const normalizedName = taskName.trim().toLowerCase();

    let found = false;

    updateData(data => {

      const task = data.tasks.find(item =>
        item.text.toLowerCase() === normalizedName &&
        !item.completed
      );

      if (task) {
        task.completed = true;
        found = true;
      }

    });

    if (!found) {
      return "I couldn't find that pending task.";
    }

    addActivity(
      `Completed task: ${taskName}`,
      "check-circle"
    );

    window.dispatchEvent(
      new CustomEvent("echo:datachange")
    );

    return `Task completed: ${taskName}`;
  }

  // SAVE NOTE

  function createNote(noteText) {

    const text = noteText.trim();

    if (!text) {
      return "Please tell me what note to save.";
    }

    updateData(data => {

      data.notes = data.notes
        ? `${data.notes}\n${text}`
        : text;

    });

    addActivity("Saved a voice note", "notebook-pen");

    const notesInput =
      document.getElementById("notesInput");

    notesInput.value = getData().notes;

    window.dispatchEvent(
      new CustomEvent("echo:datachange")
    );

    return "Your note has been saved.";
  }

  // COMMAND PROCESSING

  function processCommand(rawCommand) {

    const command = rawCommand.trim();

    if (!command) return;

    addMessage(command, "user");

    const normalized = command
      .toLowerCase()
      .replace(/[.!?]+$/g, "")
      .trim();

    // HELP

    if (
      normalized === "help" ||
      normalized === "what can you do"
    ) {

      respond(
        "I can navigate your workspace, create and complete tasks, save notes, read your tasks and give you a dashboard summary."
      );

      return;
    }

    // STOP VOICE

    if (
      normalized === "stop" ||
      normalized === "stop speaking" ||
      normalized === "stop voice"
    ) {

      stopSpeech();

      addMessage("Voice playback stopped.");

      return;
    }

    // NAVIGATION

    const navigationMatch = normalized.match(
      /^(?:open|show|go to|take me to)\s+(.+)$/
    );

    if (navigationMatch) {

      const destination =
        navigationMatch[1].trim();

      const destinations = [
        {
          page: "dashboard",
          names: ["dashboard", "home", "homepage"]
        },
        {
          page: "workspace",
          names: ["workspace", "tasks", "notes"]
        },
        {
          page: "automations",
          names: ["automations", "automation", "workflows"]
        },
        {
          page: "integrations",
          names: ["integrations", "integration", "connected tools"]
        },
        {
          page: "settings",
          names: ["settings", "preferences"]
        }
      ];

      const match = destinations.find(item =>
        item.names.some(name =>
          destination === name ||
          destination.includes(name)
        )
      );

      if (match && navigateTo(match.page)) {
        respond(`Opening ${match.page}.`);
      } else {
        respond("I couldn't find that section.");
      }

      return;
    }

    // CREATE TASK

    const taskMatch = command.match(
      /^(?:add|create|make)\s+(?:a\s+)?task(?:\s*[:,-]\s*|\s+)(.+)$/i
    );

    if (taskMatch) {
      respond(createTask(taskMatch[1]));
      return;
    }

    // COMPLETE TASK

    const completeMatch = command.match(
      /^(?:complete|finish|mark)\s+(?:the\s+)?task(?:\s*[:,-]\s*|\s+)(.+)$/i
    );

    if (completeMatch) {
      respond(completeTask(completeMatch[1]));
      return;
    }

    // SAVE NOTE

    const noteMatch = command.match(
      /^(?:save|write|add)\s+(?:a\s+)?note(?:\s*[:,-]\s*|\s+)(.+)$/i
    );

    if (noteMatch) {
      respond(createNote(noteMatch[1]));
      return;
    }

    // READ TASKS

    if (
      normalized === "read tasks" ||
      normalized === "read my tasks" ||
      normalized === "list my tasks"
    ) {

      const tasks = getData().tasks.filter(
        task => !task.completed
      );

      if (!tasks.length) {
        respond("You have no pending tasks.");
        return;
      }

      const taskText = tasks
        .slice(0, 8)
        .map((task, index) =>
          `${index + 1}. ${task.text}`
        )
        .join(". ");

      respond(
        `You have ${tasks.length} pending tasks. ${taskText}`
      );

      return;
    }

    // READ NOTES

    if (
      normalized === "read notes" ||
      normalized === "read my notes"
    ) {

      const notes = getData().notes;

      respond(
        notes
          ? `Your saved notes are: ${notes}`
          : "You have no saved notes."
      );

      return;
    }

    // READ DASHBOARD

    if (
      normalized === "read dashboard" ||
      normalized === "dashboard summary" ||
      normalized === "read my dashboard"
    ) {

      const data = getData();

      const pending = data.tasks.filter(
        task => !task.completed
      ).length;

      const completed = data.tasks.filter(
        task => task.completed
      ).length;

      respond(
        `Your dashboard summary. You have ${data.tasks.length} total tasks, ${pending} pending tasks, ${completed} completed tasks, and ${data.automations.length} saved workflows.`
      );

      return;
    }

    // UNKNOWN COMMAND

    respond(
      "I can manage your workspace commands, tasks and notes. For general intelligent conversations and advanced tool operations, my AI backend still needs to be connected."
    );
  }

  // STOP RECOGNITION

  function stopListening() {

    if (recognition && listening) {
      try {
        recognition.stop();
      } catch (error) {
        console.warn(error);
      }
    }

  }

  // STOP SPEECH

  function stopSpeech() {

    if (speechSupported) {
      window.speechSynthesis.cancel();
    }

    stopListening();

    status.textContent = "Ready to assist";
  }

  // MICROPHONE

  function startListening() {

    if (!Recognition) {

      respond(
        "Your browser does not support speech recognition. You can still type commands."
      );

      return;
    }

    if (listening) {
      stopListening();
      return;
    }

    if (speechSupported) {
      window.speechSynthesis.cancel();
    }

    recognition = new Recognition();

    recognition.lang = language.value;
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {

      listening = true;

      mic.classList.add("listening");

      mic.querySelector("span").textContent =
        "Listening...";

      status.textContent = "Listening to you...";

    };

    recognition.onresult = event => {

      const result =
        event.results?.[0]?.[0]?.transcript || "";

      if (result.trim()) {
        processCommand(result);
      }

    };

    recognition.onerror = event => {

      const errors = {
        "not-allowed": "Microphone permission was denied.",
        "service-not-allowed": "Speech recognition is unavailable.",
        "no-speech": "I didn't hear anything. Try again.",
        "audio-capture": "No microphone was detected.",
        "network": "A network error interrupted recognition.",
        "language-not-supported": "This speech language is unavailable."
      };

      respond(
        errors[event.error] ||
        "There was a voice recognition problem.",
        false
      );

    };

    recognition.onend = () => {

      listening = false;

      mic.classList.remove("listening");

      mic.querySelector("span").textContent =
        "Speak";

      if (
        !speechSupported ||
        !window.speechSynthesis.speaking
      ) {
        status.textContent = "Ready to assist";
      }

    };

    try {

      recognition.start();

    } catch (error) {

      listening = false;

      mic.classList.remove("listening");

      mic.querySelector("span").textContent =
        "Speak";

      respond(
        "I couldn't start the microphone. Please try again.",
        false
      );

    }

  }

  // TEXT COMMAND INPUT

  function sendCommand() {

    const command = input.value.trim();

    if (!command) return;

    input.value = "";

    processCommand(command);

  }

  send.addEventListener("click", sendCommand);

  input.addEventListener("keydown", event => {

    if (event.key === "Enter") {
      sendCommand();
    }

  });

  mic.addEventListener("click", startListening);

  stop.addEventListener("click", () => {

    stopSpeech();

    respond(
      "Voice playback and listening have stopped.",
      false
    );

  });

  // LANGUAGE

  language.value =
    getData().settings.voiceLanguage || "en-IN";

  language.addEventListener("change", () => {

    stopSpeech();

    updateData(data => {
      data.settings.voiceLanguage = language.value;
    });

    respond("Speech language preference updated.");

  });

  // CLEANUP

  window.addEventListener("beforeunload", stopSpeech);

  // INITIAL STATE

  if (!Recognition) {
    status.textContent = "Voice input may not be supported";
  }

  if (!speechSupported) {
    status.textContent = "Voice output unavailable";
  }

  if (window.lucide) {
    window.lucide.createIcons();
  }

}

export { initializeVoice };
