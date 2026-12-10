const config = {
  baseUrl: "http://localhost:7860/api/v1/run",
  flowId: "9a9545d3-d107-4797-b742-455662d9d2ea",
  apiKey: "sk-of3l0Ih8R1o_LYQdBgTpLBSEDOmUS6oYYrrWdiu-m8M",
  tweakKey: "GroqModel-U0oi9",
  modelName: "openai/gpt-oss-120b"
};

const { parseTestCases } = window.__TESTCASE_PARSER__ || {};

const messagesEl = document.getElementById("messages");
const previewPanel = document.getElementById("previewPanel");
const previewRowsEl = document.getElementById("previewRows");
const form = document.getElementById("chatForm");
const inputEl = document.getElementById("messageInput");
const clearBtn = document.getElementById("clearChat");
const exportBtn = document.getElementById("exportExcel");
const themeToggle = document.getElementById("themeToggle");
const statusEl = document.getElementById("statusText");
let latestRows = [];

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function addMessage(text, role = "assistant") {
  const row = document.createElement("div");
  row.className = `message-row ${role}`;

  const bubble = document.createElement("div");
  bubble.className = "message-bubble";
  bubble.innerHTML = `<p>${escapeHtml(text)}</p>`;

  const meta = document.createElement("div");
  meta.className = "message-meta";
  const time = document.createElement("span");
  time.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const copyBtn = document.createElement("button");
  copyBtn.className = "copy-btn";
  copyBtn.type = "button";
  copyBtn.textContent = "Copy";
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(text);
      copyBtn.textContent = "Copied";
      setTimeout(() => {
        copyBtn.textContent = "Copy";
      }, 1200);
    } catch (error) {
      console.error("Copy failed", error);
    }
  });

  meta.appendChild(time);
  meta.appendChild(copyBtn);
  row.appendChild(bubble);
  row.appendChild(meta);
  messagesEl.appendChild(row);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function showError(message) {
  const error = document.createElement("div");
  error.className = "error-banner";
  error.textContent = message;
  messagesEl.appendChild(error);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function showWelcome() {
  addMessage("Happy to help you in Testcase generation", "assistant");
}

function clearMessages() {
  messagesEl.innerHTML = "";
  latestRows = [];
  exportBtn.disabled = true;
  renderPreview([]);
  setStatus("Ready to generate test cases.");
  showWelcome();
}

function renderPreview(rows) {
  previewPanel.classList.toggle("hidden", !rows.length);
  previewRowsEl.innerHTML = "";

  if (!rows.length) {
    return;
  }

  rows.forEach((row) => {
    const card = document.createElement("div");
    card.className = "preview-card";
    card.innerHTML = `
      <strong>${escapeHtml(row.id)} - ${escapeHtml(row.description)}</strong>
      <div>${escapeHtml(row.steps)}</div>
      <div class="meta">Priority: ${escapeHtml(row.priority)} | Expected: ${escapeHtml(row.expectedResult)}</div>
    `;
    previewRowsEl.appendChild(card);
  });
}

function setStatus(message) {
  statusEl.textContent = message;
}

function setTheme(theme) {
  document.body.setAttribute("data-theme", theme);
  themeToggle.textContent = theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode";
}

function isUuidString(value) {
  return /^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i.test(value.trim());
}

function shouldIgnoreKey(key) {
  return [
    "id",
    "flow_id",
    "session_id",
    "model_name",
    "input_value",
    "input",
    "prompt",
    "source",
    "source_name",
    "usage",
    "properties",
    "state",
    "icon",
    "targets",
    "positive_feedback",
    "allow_markdown"
  ].includes(key);
}

function findTextValue(value, path = []) {
  if (typeof value === "string") {
    const text = value.trim();
    if (!text) {
      return null;
    }

    if (isUuidString(text)) {
      return null;
    }

    if (path.some((key) => ["id", "flow_id", "session_id", "model_name"].includes(key))) {
      return null;
    }

    return text;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findTextValue(item, path);
      if (found) {
        return found;
      }
    }
    return null;
  }

  if (value && typeof value === "object") {
    const primaryKeys = [
      "generated_text",
      "output_value",
      "output_text",
      "text",
      "message",
      "content",
      "response",
      "result",
      "output",
      "answer"
    ];

    for (const key of primaryKeys) {
      if (key in value) {
        const found = findTextValue(value[key], [...path, key]);
        if (found) {
          return found;
        }
      }
    }

    if (Array.isArray(value.choices)) {
      for (const choice of value.choices) {
        const found = findTextValue(choice, [...path, "choices"]);
        if (found) {
          return found;
        }
      }
    }

    for (const [key, nestedValue] of Object.entries(value)) {
      if (shouldIgnoreKey(key)) {
        continue;
      }
      const found = findTextValue(nestedValue, [...path, key]);
      if (found) {
        return found;
      }
    }
  }

  return null;
}

function buildRowsFromText(text) {
  const normalized = text.trim();
  if (!normalized) {
    return [
      {
        id: "TC01",
        description: "No generated text was returned by the API.",
        steps: "1. Review the response.\n2. Confirm the model output.\n3. Retry if needed.",
        priority: "Medium",
        expectedResult: "The system returns generated test cases."
      }
    ];
  }

  if (typeof parseTestCases === "function") {
    const parsed = parseTestCases(normalized);
    if (parsed && parsed.length) {
      return parsed;
    }
  }

  return [
    {
      id: "TC01",
      description: normalized,
      steps: "1. Review the generated case.\n2. Validate the expected behavior.\n3. Use this as a draft for testing.",
      priority: "High",
      expectedResult: "The generated test case matches the input story."
    }
  ];
}

function downloadExcel(rows) {
  const header = ["TC ID", "Description", "Steps", "Priority", "Expected Result"];
  const lines = [header.join("\t")];

  rows.forEach((row) => {
    const values = [row.id, row.description, row.steps, row.priority, row.expectedResult];
    lines.push(values.map((value) => String(value).replace(/\n/g, " ").replace(/\t/g, " ")).join("\t"));
  });

  const blob = new Blob([lines.join("\n")], { type: "application/vnd.ms-excel;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "testcases.xls";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

async function sendMessageToApi(userText) {
  const payload = {
    output_type: "chat",
    input_type: "chat",
    input_value: userText,
    tweaks: {
      [config.tweakKey]: {
        model_name: config.modelName
      }
    }
  };

  const response = await fetch(`${config.baseUrl}/${config.flowId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": config.apiKey
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  const data = await response.json();
  const extractedText = findTextValue(data);
  return extractedText || "The API did not return readable content.";
}

async function sendMessage(message) {
  const text = message.trim();
  if (!text) {
    showError("Please enter a user story before sending.");
    return;
  }

  addMessage(text, "user");
  setStatus("Generating test cases from the Langflow API...");

  try {
    const reply = await sendMessageToApi(text);
    latestRows = buildRowsFromText(reply);
    renderPreview(latestRows);
    exportBtn.disabled = false;
    addMessage(reply, "assistant");
    setStatus("Test cases generated successfully.");
  } catch (error) {
    console.error(error);
    latestRows = [];
    exportBtn.disabled = true;
    addMessage("Unable to reach the configured Langflow endpoint. Please confirm that the local server is running.", "assistant");
    showError("API request failed. Please verify the local Langflow service and the configured endpoint.");
    setStatus("API request failed.");
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = inputEl.value;
  inputEl.value = "";
  sendMessage(value);
});

clearBtn.addEventListener("click", () => {
  clearMessages();
});

exportBtn.addEventListener("click", () => {
  if (!latestRows.length) {
    showError("Generate test cases first so they can be exported.");
    return;
  }

  downloadExcel(latestRows);
  setStatus("Excel export downloaded.");
});

themeToggle.addEventListener("click", () => {
  const nextTheme = document.body.getAttribute("data-theme") === "dark" ? "light" : "dark";
  setTheme(nextTheme);
});

document.querySelectorAll(".story-card").forEach((card) => {
  card.addEventListener("click", () => {
    inputEl.value = card.dataset.story;
    inputEl.focus();
  });
});

document.addEventListener("DOMContentLoaded", () => {
  setTheme("light");
  clearMessages();
});
