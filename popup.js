const API_URL = "https://integrate.api.nvidia.com/v1/chat/completions";
const MODEL = "nvidia/nemotron-3.5-super-vl-120b-a12b";

const apiKeyInput = document.querySelector("#api-key");
const keyStatus = document.querySelector("#key-status");
const conversation = document.querySelector("#conversation");
const form = document.querySelector("#chat-form");
const promptInput = document.querySelector("#prompt");
const sendButton = document.querySelector("#send");
const status = document.querySelector("#status");
const messages = [];

chrome.storage.local.get("nvidiaApiKey", ({ nvidiaApiKey }) => {
  if (nvidiaApiKey) {
    apiKeyInput.value = nvidiaApiKey;
    keyStatus.textContent = "A key is saved in this browser profile.";
  }
});

document.querySelector("#save-key").addEventListener("click", async () => {
  const key = apiKeyInput.value.trim();
  if (!key) {
    await chrome.storage.local.remove("nvidiaApiKey");
    keyStatus.textContent = "Saved key removed.";
    return;
  }

  await chrome.storage.local.set({ nvidiaApiKey: key });
  keyStatus.textContent = "Key saved in this browser profile.";
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const prompt = promptInput.value.trim();
  if (!prompt || sendButton.disabled) return;

  const { nvidiaApiKey } = await chrome.storage.local.get("nvidiaApiKey");
  if (!nvidiaApiKey) {
    status.textContent = "Save your NVIDIA API key first.";
    apiKeyInput.focus();
    return;
  }

  removeEmptyState();
  messages.push({ role: "user", content: prompt });
  appendMessage("user", prompt);
  const assistantBubble = appendMessage("assistant", "");
  promptInput.value = "";
  sendButton.disabled = true;
  status.textContent = "Thinking...";

  try {
    await streamCompletion(nvidiaApiKey, assistantBubble);
    messages.push({ role: "assistant", content: assistantBubble.textContent });
    status.textContent = "Ready";
  } catch (error) {
    assistantBubble.remove();
    messages.pop();
    status.textContent = error.message;
  } finally {
    sendButton.disabled = false;
    promptInput.focus();
  }
});

async function streamCompletion(apiKey, assistantBubble) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: "text/event-stream",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL,
      messages,
      temperature: 1,
      top_p: 0.95,
      max_tokens: 16384,
      seed: 42,
      extra_body: { chat_template_kwargs: { enable_thinking: true } },
      stream: true,
    }),
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const apiMessage = body?.error?.message;
    throw new Error(apiMessage || `NVIDIA API error (${response.status}).`);
  }
  if (!response.body) {
    throw new Error("The response did not include a readable stream.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    buffer += decoder.decode(value, { stream: !done });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      appendStreamLine(line, assistantBubble);
    }

    if (done) {
      if (buffer) appendStreamLine(buffer, assistantBubble);
      break;
    }
  }
}

function appendStreamLine(line, assistantBubble) {
  if (!line.startsWith("data:")) return;
  const data = line.slice(5).trim();
  if (!data || data === "[DONE]") return;

  let chunk;
  try {
    chunk = JSON.parse(data);
  } catch {
    return;
  }

  const content = chunk.choices?.[0]?.delta?.content;
  if (typeof content === "string") {
    assistantBubble.textContent += content;
    conversation.scrollTop = conversation.scrollHeight;
  }
}

function removeEmptyState() {
  conversation.querySelector(".empty-state")?.remove();
}

function appendMessage(role, text) {
  const bubble = document.createElement("div");
  bubble.className = `message ${role}`;
  bubble.textContent = text;
  conversation.append(bubble);
  conversation.scrollTop = conversation.scrollHeight;
  return bubble;
}
