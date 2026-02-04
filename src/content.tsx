import { DEFAULT_MODEL_GEMINI, DEFAULT_MODEL_GROQ, MODELS } from "./App";
import { SYSTEM_PROMPT } from "./constants/prompt";
import axios from "axios";

const BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models/";

async function getAIResponse(prompt: string) {
  const storageData = await chrome.storage.local.get(["apiKey", "groqKey", "model", "provider"]);
  const provider = storageData.provider || "gemini";
  const model = storageData.model || (provider === "gemini" ? DEFAULT_MODEL_GEMINI : DEFAULT_MODEL_GROQ);

  if (provider === "groq") {
    const apiKey = storageData.groqKey;
    if (!apiKey) {
      showToast("Groq API Key not found. Please set it in the extension popup.", "error");
      throw new Error("Groq API Key not found");
    }

    try {
      const response = await axios.post(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          messages: [
            {
              role: "user",
              content: prompt,
            },
          ],
          model: model,
          reasoning_effort: MODELS.groq.find((m) => model === m.id)?.reasoning_effort,
        },
        {
          headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
        }
      );

      const text = response.data.choices[0]?.message?.content;
      let solution = parseJsonFromLLM(text);
      console.log(solution);
      console.log(JSON.stringify(response.data));

      return solution;
    } catch (error: any) {
      console.error("Groq API Error:", error);
      showToast(`Groq Error: ${error.response?.data?.error?.message || error.message}`, "error");
      throw error;
    }
  } else {
    // Gemini
    const apiKey = storageData.apiKey;
    if (!apiKey) {
      showToast("Gemini API Key not found. Please set it in the extension popup.", "error");
      throw new Error("Gemini API Key not found");
    }

    try {
      const response = await axios.post(
        `${BASE_URL}${model}:generateContent?key=` + apiKey,
        {
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
        },
      );

      const text = response.data.candidates[0]?.content?.parts[0]?.text;
      let solution = parseJsonFromLLM(text);
      console.log(solution);
      console.log(JSON.stringify(response.data));

      return solution;
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      showToast(`Gemini Error: ${error.response?.data?.error?.message || error.message}`, "error");
      throw error;
    }
  }
}

const desc = document.querySelector(".N0gd6") as HTMLElement;
let allQuestions: any = document.querySelectorAll(".geS5n");

let button = document.createElement("button");
button.textContent = "Solve All";
if (desc) desc.append(button);
else allQuestions[0].append(button);

button.onclick = async () => {
  solveAllQuestions();
};

allQuestions.forEach((question: any) => {
  let options = question.querySelectorAll(".AB7Lab");
  if (options.length < 2) return;

  let button = document.createElement("button");
  button.textContent = "";
  button.style.padding = "5px";
  button.style.margin = "5px";
  button.style.width = "10px";
  button.style.height = "10px";
  button.style.color = "white";
  question.append(button);
  button.onclick = async () => {
    const formContext = await getFormContext();
    navigator.clipboard.writeText(question.innerText.replace("1 point", "Options:"));

    let prompt = SYSTEM_PROMPT
      .replace("{{Context}}", formContext)
      .replace("{{Question}}", question.innerText).replace("1 point", "Options:").replace("*", " ");

    prompt = prompt.replace("*", "")
    console.log(prompt);

    try {
      const solution = await getAIResponse(prompt);
      if (solution && solution.correctOption != -1) {
        options[solution.correctOption - 1].click();
        showToast("Question solved!", "success");
      } else {
        showToast("AI was not able to solve the question", "error");
      }
      console.log(prompt);

    } catch (e: any) {
      console.error(e);
    }
  }
});

async function solveAllQuestions() {
  const formContext = await getFormContext();
  let allQuestions: any = document.querySelectorAll(".geS5n");
  for (let question of allQuestions) {
    try {
      let options = question.querySelectorAll(".AB7Lab");
      if (options.length > 1) {

        let prompt = SYSTEM_PROMPT
          .replace("{{Context}}", formContext)
          .replace("{{Question}}", question.innerText).replace("1 point", "Options:").replace("*", " ");

        prompt = prompt.replace("*", "")
        console.log(prompt);

        const solution = await getAIResponse(prompt)
        if (solution && solution.correctOption != -1) {
          options[solution.correctOption - 1].click();
        } else {
          showToast("AI was not able to solve a question", "error");
        }
      };
    } catch (e) {
      console.error(e);
    }
  }
  showToast("Finished solving all questions", "success");
};

async function getFormContext(): Promise<string> {
  const storageData = await chrome.storage.local.get(["useContext"]);
  const useContext = storageData.useContext !== false; // Default: true

  if (!useContext) return "";
  if (!desc) return "";
  return desc.innerText
    .replace(/\s+/g, " ")
    .trim();
}

function parseJsonFromLLM(output: string): any {
  try {
    return JSON.parse(output);
  } catch { }
  const cleaned = output
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch { }
  const firstBrace = cleaned.indexOf("{");
  const firstBracket = cleaned.indexOf("[");
  const start =
    firstBrace === -1
      ? firstBracket
      : firstBracket === -1
        ? firstBrace
        : Math.min(firstBrace, firstBracket);
  if (start === -1) throw new Error("No JSON structure found");
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = start; i < cleaned.length; i++) {
    const char = cleaned[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (char === "\\") {
      escaped = true;
      continue;
    }
    if (char === `"`) {
      inString = !inString;
    }
    if (!inString) {
      if (char === "{" || char === "[") depth++;
      if (char === "}" || char === "]") depth--;

      if (depth === 0) {
        const jsonSlice = cleaned.slice(start, i + 1);
        try {
          return JSON.parse(jsonSlice);
        } catch (e) {
          break;
        }
      }
    }
  }
  return null;
}

function showToast(message: string, type: 'error' | 'success' = 'error') {
  const toast = document.createElement('div');
  toast.innerText = message;
  toast.style.position = 'fixed';
  toast.style.bottom = '20px';
  toast.style.right = '20px';
  toast.style.padding = '10px 20px';
  toast.style.backgroundColor = type === 'error' ? '#ef4444' : '#22c55e';
  toast.style.color = 'white';
  toast.style.borderRadius = '5px';
  toast.style.zIndex = '9999';
  toast.style.boxShadow = '0 2px 5px rgba(0,0,0,0.2)';
  toast.style.transition = 'opacity 0.5s ease-in-out';
  toast.style.fontFamily = 'system-ui, -apple-system, sans-serif';

  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => {
      if (document.body.contains(toast)) {
        document.body.removeChild(toast);
      }
    }, 500);
  }, 3000);
}