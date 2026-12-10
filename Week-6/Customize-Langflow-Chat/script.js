document.addEventListener("DOMContentLoaded", () => {
  const themeToggle = document.getElementById("themeToggle");
  const exportBtn = document.getElementById("exportExcel");
  const extractBtn = document.getElementById("extractChat");
  const loadTemplateBtn = document.getElementById("loadTemplate");
  const downloadTemplateBtn = document.getElementById("downloadTemplate");
  const testcaseContent = document.getElementById("testcaseContent");
  const storyButtons = Array.from(document.querySelectorAll(".story-action"));

  const storySamples = {
    banking: "As a customer, I want to transfer funds securely between accounts so that I can manage my savings and checking balances.",
    finance: "As an accountant, I want to generate quarterly financial reports automatically so that I can analyze spend and revenue trends.",
    insurance: "As a policyholder, I want to submit a claim online with supporting documents so that my request can be reviewed quickly.",
  };

  const setTheme = (mode) => {
    document.body.classList.toggle("dark", mode === "dark");
    themeToggle.textContent = mode === "dark" ? "Light Mode" : "Dark Mode";
  };

  const savedTheme = localStorage.getItem("themeMode") || "light";
  setTheme(savedTheme);

  themeToggle.addEventListener("click", () => {
    const nextTheme = document.body.classList.contains("dark") ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("themeMode", nextTheme);
  });

  const parseTestCaseText = (text) => {
    const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    const row = {
      "Test Case ID": "TC-001",
      Description: "",
      Preconditions: "",
      Steps: "",
      "Expected Result": "",
      Notes: "",
    };
    let currentKey = "Description";

    lines.forEach((line) => {
      const normalized = line.toLowerCase();
      if (/^test case id[:\-]/i.test(line)) {
        row["Test Case ID"] = line.replace(/^test case id[:\-]\s*/i, "");
        return;
      }
      if (/^preconditions?[:\-]/i.test(line)) {
        currentKey = "Preconditions";
        row[currentKey] = line.replace(/^preconditions?[:\-]\s*/i, "");
        return;
      }
      if (/^steps?[:\-]/i.test(line)) {
        currentKey = "Steps";
        row[currentKey] = line.replace(/^steps?[:\-]\s*/i, "");
        return;
      }
      if (/^expected result[:\-]/i.test(line)) {
        currentKey = "Expected Result";
        row[currentKey] = line.replace(/^expected result[:\-]\s*/i, "");
        return;
      }
      if (/^notes?[:\-]/i.test(line)) {
        currentKey = "Notes";
        row[currentKey] = line.replace(/^notes?[:\-]\s*/i, "");
        return;
      }
      row[currentKey] = row[currentKey] ? `${row[currentKey]} \n${line}` : line;
    });

    return [row];
  };

  const exportToExcel = () => {
    const rawText = testcaseContent.value.trim();
    if (!rawText) {
      alert("Please paste the generated test case or extract it from the chat before exporting.");
      return;
    }

    const worksheetData = parseTestCaseText(rawText);
    const worksheet = XLSX.utils.json_to_sheet(worksheetData, {
      header: ["Test Case ID", "Description", "Preconditions", "Steps", "Expected Result", "Notes"],
    });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Test Case");
    XLSX.writeFile(workbook, "test-case.xlsx");
  };

  const loadSampleTemplate = () => {
    testcaseContent.value = "Test Case ID: TC-001\nDescription: \nPreconditions: \nSteps: 1. \n2. \nExpected Result: \nNotes: \n";
  };

  const downloadSampleTemplate = () => {
    const worksheetData = [
      {
        "Test Case ID": "TC-001",
        Description: "",
        Preconditions: "",
        Steps: "1. \n2. \n3. ",
        "Expected Result": "",
        Notes: "",
      },
    ];
    const worksheet = XLSX.utils.json_to_sheet(worksheetData, {
      header: ["Test Case ID", "Description", "Preconditions", "Steps", "Expected Result", "Notes"],
    });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Test Case Template");
    XLSX.writeFile(workbook, "test-case-template.xlsx");
  };

  const copyStoryPrompt = (storyKey) => {
    const prompt = storySamples[storyKey];
    if (!prompt) {
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(prompt).then(() => {
        alert(`Sample story copied to clipboard. Paste it into the chat prompt.`);
      }).catch(() => {
        alert(`Unable to write to clipboard automatically. Please copy the following text manually:\n\n${prompt}`);
      });
      return;
    }
    alert(`Copy the story manually:\n\n${prompt}`);
  };

  storyButtons.forEach((button) => {
    button.addEventListener("click", () => {
      copyStoryPrompt(button.dataset.story);
    });
  });

  const extractFromChat = () => {
    const chatComponent = document.querySelector("langflow-chat");
    if (!chatComponent) {
      testcaseContent.value = "Unable to find the Langflow chat component. Please paste the content manually.";
      return;
    }

    let extracted = "";
    try {
      const shadow = chatComponent.shadowRoot;
      if (shadow) {
        const messages = Array.from(shadow.querySelectorAll("div, span, p, li"));
        extracted = messages.map((node) => node.textContent.trim()).filter(Boolean).join("\n");
      }
    } catch (error) {
      console.warn("Chat extraction failed:", error);
    }

    testcaseContent.value = extracted || "Automatic extraction is not available for this Langflow chat instance. Please paste the generated test case text here.";
  };

  extractBtn.addEventListener("click", extractFromChat);
  loadTemplateBtn.addEventListener("click", loadSampleTemplate);
  downloadTemplateBtn.addEventListener("click", downloadSampleTemplate);
  exportBtn.addEventListener("click", exportToExcel);
});
