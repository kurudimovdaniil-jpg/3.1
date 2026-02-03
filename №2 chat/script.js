// Важно: ключ будет виден в браузере. Для продакшена лучше использовать backend.
const OPENAI_API_KEY = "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";

const chatHistoryEl = document.getElementById("chatHistory");
const userInputEl = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");
const themeToggle = document.getElementById("themeToggle");

const TYPE_SPEED = 18; // Скорость печати (мс на символ)

const messages = [
  {
    role: "system",
    content:
      "Ты — вежливый и краткий помощник. Отвечай по делу и структурированно.",
  },
];

function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);
}

function initTheme() {
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme) {
    setTheme(savedTheme);
  } else {
    setTheme("dark");
  }
}

function createMessage(text, role, extraClass = "") {
  const message = document.createElement("div");
  message.className = `message ${role} ${extraClass}`.trim();
  message.textContent = text;
  chatHistoryEl.appendChild(message);
  chatHistoryEl.scrollTop = chatHistoryEl.scrollHeight;
  return message;
}

function setThinking(isThinking) {
  const existing = document.querySelector(".message.thinking");
  if (isThinking && !existing) {
    createMessage("thinking…", "assistant", "thinking");
  }
  if (!isThinking && existing) {
    existing.remove();
  }
}

function disableInput(isDisabled) {
  sendBtn.disabled = isDisabled;
  userInputEl.disabled = isDisabled;
}

function autoGrow() {
  userInputEl.style.height = "auto";
  userInputEl.style.height = `${userInputEl.scrollHeight}px`;
}

async function typeText(element, text) {
  element.textContent = "";
  for (let i = 0; i < text.length; i += 1) {
    element.textContent += text[i];
    chatHistoryEl.scrollTop = chatHistoryEl.scrollHeight;
    await new Promise((resolve) => setTimeout(resolve, TYPE_SPEED));
  }
}

async function requestAI() {
  if (OPENAI_API_KEY === "YOUR_API_KEY_HERE") {
    createMessage("Ошибка: вставьте свой OpenAI API ключ в script.js.", "assistant");
    return null;
  }

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages,
        temperature: 0.7,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      const message =
        errorData?.error?.message || "Не удалось получить ответ от API.";
      throw new Error(message);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content?.trim() || "";
  } catch (error) {
    createMessage(`Ошибка: ${error.message}`, "assistant");
    return null;
  }
}

async function handleSend() {
  const text = userInputEl.value.trim();
  if (!text) return;

  createMessage(text, "user");
  messages.push({ role: "user", content: text });

  userInputEl.value = "";
  autoGrow();
  disableInput(true);
  setThinking(true);

  const reply = await requestAI();
  setThinking(false);

  if (reply !== null) {
    const assistantMessage = createMessage("", "assistant");
    await typeText(assistantMessage, reply);
    messages.push({ role: "assistant", content: reply });
  }

  disableInput(false);
  userInputEl.focus();
}

userInputEl.addEventListener("input", autoGrow);
userInputEl.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    handleSend();
  }
});

sendBtn.addEventListener("click", handleSend);

themeToggle.addEventListener("click", () => {
  const currentTheme = document.documentElement.getAttribute("data-theme");
  const nextTheme = currentTheme === "dark" ? "light" : "dark";
  setTheme(nextTheme);
});

initTheme();
