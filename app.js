const chat = document.querySelector("#chat");
const input = document.querySelector("#message");
const form = document.querySelector("#composer");
const micBtn = document.querySelector("#micBtn");
const speakBtn = document.querySelector("#speakBtn");
const notesBtn = document.querySelector("#notesBtn");
const installBtn = document.querySelector("#installBtn");
let voiceOn = true;
let installPrompt = null;
let notes = JSON.parse(localStorage.getItem("ultron-notes") || "[]");

function addMessage(who, text) {
  const el = document.createElement("article");
  el.className = `msg ${who}`;
  const label = document.createElement("b");
  label.textContent = who === "bot" ? "ULTRON" : "TÚ";
  const p = document.createElement("p");
  p.textContent = text;
  el.append(label, p); chat.append(el); chat.scrollTop = chat.scrollHeight;
}
function say(text) {
  if (!voiceOn || !("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "es-CR"; u.rate = 1; u.pitch = .82;
  speechSynthesis.speak(u);
}
function reply(text) { addMessage("bot", text); say(text); }

function localAnswer(raw) {
  const t = raw.toLowerCase().trim();
  if (/^(ayuda|help|comandos)$/.test(t)) {
    return "Comandos disponibles:\n• “¿Qué hora es?”\n• “¿Qué fecha es?”\n• “Anotá [texto]” para guardar una nota.\n• “Mis notas” para verlas.\n• “Borrar notas” para eliminarlas.\n\nEsta versión funciona localmente con comandos sencillos; todavía no es un modelo de IA generativa.";
  }
  if (t.includes("hora")) return "En este dispositivo son las " + new Date().toLocaleTimeString("es-CR",{hour:"2-digit",minute:"2-digit"}) + ".";
  if (t.includes("fecha") || t.includes("día de hoy")) return "Hoy es " + new Date().toLocaleDateString("es-CR",{weekday:"long",year:"numeric",month:"long",day:"numeric"}) + ".";
  if (t.startsWith("anotá ") || t.startsWith("anota ") || t.startsWith("guardar nota ")) {
    const note = raw.replace(/^(anotá|anota|guardar nota)\s+/i,"").trim();
    if (!note) return "Decime qué querés guardar después de “anotá”.";
    notes.push({text:note, date:new Date().toLocaleString("es-CR")});
    localStorage.setItem("ultron-notes",JSON.stringify(notes));
    return "Nota guardada en este dispositivo: " + note;
  }
  if (t === "mis notas" || t === "ver notas") return notes.length ? "Tus notas:\n" + notes.map((n,i)=>`${i+1}. ${n.text}`).join("\n") : "Todavía no tenés notas guardadas.";
  if (t === "borrar notas") { notes=[]; localStorage.setItem("ultron-notes","[]"); return "Se borraron las notas guardadas en esta aplicación."; }
  if (t.includes("quién sos") || t.includes("quien eres") || t.includes("quién eres")) return "Soy Ultron, tu asistente local. Por ahora puedo gestionar notas y responder comandos básicos.";
  return "Todavía no tengo un modelo de lenguaje local conectado, así que no puedo razonar sobre esa pregunta. Escribí “ayuda” para ver lo que puedo hacer.";
}
form.addEventListener("submit", e => {
  e.preventDefault(); const value=input.value.trim(); if(!value)return;
  addMessage("user",value); input.value=""; reply(localAnswer(value));
});
notesBtn.addEventListener("click",()=>reply(localAnswer("mis notas")));
speakBtn.addEventListener("click",()=>{voiceOn=!voiceOn;speakBtn.textContent=voiceOn?"🔊 Voz: activada":"🔇 Voz: apagada";});
micBtn.addEventListener("click",()=>{
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){reply("Este navegador no ofrece reconocimiento de voz compatible. Podés escribir el comando.");return;}
  const rec=new SR(); rec.lang="es-CR"; rec.interimResults=false; rec.maxAlternatives=1;
  micBtn.disabled=true; micBtn.textContent="Escuchando…";
  rec.onresult=e=>{input.value=e.results[0][0].transcript;form.requestSubmit();};
  rec.onerror=()=>reply("No pude reconocer el audio. Revisá el permiso del micrófono e intentá otra vez.");
  rec.onend=()=>{micBtn.disabled=false;micBtn.textContent="🎙️ Hablar";};
  rec.start();
});
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;installBtn.hidden=false;});
installBtn.addEventListener("click",async()=>{if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;installBtn.hidden=true;});
if("serviceWorker" in navigator) window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
