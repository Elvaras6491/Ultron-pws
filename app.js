import { CreateMLCEngine } from "https://esm.run/@mlc-ai/web-llm";

const MODEL_ID = "Qwen2.5-0.5B-Instruct-q4f16_1-MLC";

const SYSTEM_PROMPT = `
Te llamás Ultron.
Sos un asistente personal inspirado en JARVIS.
Tu personalidad es serena, elegante, inteligente, precisa y técnica.
Hablás español natural de Costa Rica, usando expresiones ticas moderadamente.
Tenés un humor sutil cuando corresponde.
Respondés con claridad y evitás inventar información.
No afirmés tener acceso a funciones del teléfono o Internet si no lo tenés.
`;

const chat = document.querySelector("#chat");
const input = document.querySelector("#message");
const form = document.querySelector("#composer");
const sendBtn = form.querySelector("button");
const micBtn = document.querySelector("#micBtn");
const speakBtn = document.querySelector("#speakBtn");
const clearBtn = document.querySelector("#clearBtn");
const loadBtn = document.querySelector("#loadModelBtn");
const progressBar = document.querySelector("#progressBar");
const progressText = document.querySelector("#progressText");
const statusText = document.querySelector("#statusText");
const statusDot = document.querySelector("#statusDot");
const installBtn = document.querySelector("#installBtn");

let engine = null;
let voiceOn = true;
let busy = false;
let installPrompt = null;
let history = [];

try {
  history = JSON.parse(localStorage.getItem("ultron-chat-v2") || "[]");
} catch {
  history = [];
}

function setStatus(text, ready = false) {
  statusText.textContent = text;
  statusDot.classList.toggle("ready", ready);
}

function addMessage(who, text, save = true) {
  const el = document.createElement("article");
  el.className = `msg ${who}`;

  const label = document.createElement("b");
  label.textContent = who === "bot" ? "ULTRON" : "TÚ";

  const p = document.createElement("p");
  p.textContent = text;

  el.append(label, p);
  chat.append(el);
  chat.scrollTop = chat.scrollHeight;

  if (save) {
    history.push({
      role: who === "bot" ? "assistant" : "user",
      content: text
    });

    history = history.slice(-16);
    localStorage.setItem("ultron-chat-v2", JSON.stringify(history));
  }
}

function renderHistory() {
  for (const item of history) {
    addMessage(
      item.role === "assistant" ? "bot" : "user",
      item.content,
      false
    );
  }
}

function chooseSpanishVoice() {
  const voices = speechSynthesis.getVoices();

  return voices.find(v => /^es-CR$/i.test(v.lang)) ||
    voices.find(v => /^es-/i.test(v.lang)) ||
    null;
}

function say(text) {
  if (!voiceOn || !("speechSynthesis" in window)) return;

  speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  const voice = chooseSpanishVoice();

  if (voice) utterance.voice = voice;

  utterance.lang = voice?.lang || "es-CR";
  utterance.rate = 0.94;
  utterance.pitch = 0.85;

  speechSynthesis.speak(utterance);
}

function setBusy(value) {
  busy = value;
  input.disabled = !engine || value;
  sendBtn.disabled = !engine || value;
  loadBtn.disabled = value;
}

async function loadModel() {
  if (engine || busy) return;

  setBusy(true);
  loadBtn.textContent = "Cargando…";
  setStatus("Preparando motor");

  progressText.textContent =
    "Comprobando WebGPU y preparando la descarga…";

  try {
    if (!navigator.gpu) {
      throw new Error("Este navegador no ofrece WebGPU.");
    }

    const adapter = await navigator.gpu.requestAdapter();

    if (!adapter) {
      throw new Error("No se encontró un adaptador gráfico compatible.");
    }

    engine = await CreateMLCEngine(MODEL_ID, {
      initProgressCallback: (report) => {
        const fraction = Number(report.progress || 0);

        progressBar.style.width =
          Math.max(0, Math.min(100, fraction * 100)) + "%";

        progressText.textContent =
          report.text || "Descargando componentes del modelo…";
      }
    });

    setStatus("IA local lista", true);

    progressText.textContent =
      "Modelo cargado. Ya podés conversar.";

    loadBtn.textContent = "IA cargada";
    loadBtn.disabled = true;

    input.disabled = false;
    sendBtn.disabled = false;

    input.placeholder = "Preguntale algo a Ultron…";

    addMessage(
      "bot",
      "Motor local inicializado. A tu disposición. ¿En qué puedo ayudarte?"
    );

    say("Motor local inicializado. A tu disposición.");

  } catch (error) {
    engine = null;

    setStatus("No se pudo cargar");

    loadBtn.textContent = "Reintentar carga";

    progressText.textContent =
      "Error: " + (error?.message || String(error));

    addMessage(
      "bot",
      "No pude iniciar el motor local. " +
      (error?.message || "")
    );

  } finally {
    busy = false;

    if (!engine) {
      loadBtn.disabled = false;
    }
  }
}

async function sendMessage(text) {
  if (!engine || busy || !text.trim()) return;

  addMessage("user", text);

  setBusy(true);
  setStatus("Procesando");

  const messages = [
    { role: "system", content: SYSTEM_PROMPT },
    ...history.slice(-12)
  ];

  try {
    const result = await engine.chat.completions.create({
      messages,
      temperature: 0.7,
      max_tokens: 220
    });

    const answer =
      result.choices?.[0]?.message?.content?.trim() ||
      "No logré generar una respuesta. Probá de nuevo.";

    addMessage("bot", answer);
    say(answer);

    setStatus("IA local lista", true);

  } catch (error) {
    addMessage(
      "bot",
      "Ocurrió un problema al generar la respuesta: " +
      (error?.message || String(error))
    );

    setStatus("Error de generación");

  } finally {
    setBusy(false);
    input.focus();
  }
}

form.addEventListener("submit", async event => {
  event.preventDefault();

  const text = input.value.trim();

  if (!text || !engine || busy) return;

  input.value = "";
  await sendMessage(text);
});

loadBtn.addEventListener("click", loadModel);

speakBtn.addEventListener("click", () => {
  voiceOn = !voiceOn;

  speakBtn.textContent = voiceOn
    ? "🔊 Voz activada"
    : "🔇 Voz apagada";

  if (!voiceOn && "speechSynthesis" in window) {
    speechSynthesis.cancel();
  }
});

clearBtn.addEventListener("click", () => {
  history = [];

  localStorage.removeItem("ultron-chat-v2");
  chat.replaceChildren();

  addMessage(
    "bot",
    engine
      ? "Conversación limpia. ¿En qué puedo ayudarte?"
      : "Chat limpio. Cargá el modelo para conversar."
  );
});

micBtn.addEventListener("click", () => {
  const Recognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!Recognition) {
    addMessage(
      "bot",
      "Este navegador no ofrece reconocimiento de voz."
    );
    return;
  }

  const recognition = new Recognition();

  recognition.lang = "es-CR";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  micBtn.disabled = true;
  micBtn.textContent = "Escuchando…";

  recognition.onresult = event => {
    input.value = event.results[0][0].transcript;
    form.requestSubmit();
  };

  recognition.onerror = () => {
    addMessage(
      "bot",
      "No pude reconocer el audio. Revisá el permiso del micrófono."
    );
  };

  recognition.onend = () => {
    micBtn.disabled = false;
    micBtn.textContent = "🎙️ Hablar";
  };

  try {
    recognition.start();
  } catch {
    micBtn.disabled = false;
    micBtn.textContent = "🎙️ Hablar";
  }
});

window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  installPrompt = event;
  installBtn.hidden = false;
});

installBtn.addEventListener("click", async () => {
  if (!installPrompt) return;

  installPrompt.prompt();
  await installPrompt.userChoice;

  installPrompt = null;
  installBtn.hidden = true;
});

if ("speechSynthesis" in window) {
  speechSynthesis.onvoiceschanged = () => {};
}

if (history.length) {
  renderHistory();
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
