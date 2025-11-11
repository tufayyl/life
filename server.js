// server.js — static site + /api/chat with health-only scope and hidden system prompt
require("dotenv").config();
const express = require("express");
const path = require("path");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname))); // serves index.html, styles.css, script.js, chatbot.js

const MODEL = process.env.OPENROUTER_MODEL || "meta-llama/llama-3.1-8b-instruct";
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const PORT = process.env.PORT || 3000;

// ---- scope rules ----
const REFUSAL_TEXT =
  "I’m not designed to answer that. I only help with health, mental health, sleep, diet, and activity.";

const ALLOWED_TOPICS = [
  "health","wellness","safety","temperature","fever","symptom","risk",
  "mental","anxiety","stress","depression","mood","therapy","counseling","mindfulness","meditation",
  "sleep","insomnia","rest","circadian","nap",
  "diet","food","meal","calorie","nutrition","hydrate","hydration","water","protein","carb","fat","vitamin",
  "exercise","workout","walk","steps","run","yoga","strength","cardio","fitness","activity",
  "bmi","weight","height","age","heart rate","pulse","bp","blood pressure"
];

function lastUserText(messages) {
  if (!Array.isArray(messages)) return "";
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    if (m?.role === "user" && typeof m.content === "string") return m.content;
  }
  return "";
}
function inScope(messages) {
  const q = lastUserText(messages).toLowerCase();
  return ALLOWED_TOPICS.some(k => q.includes(k));
}

// ---- hidden system prompt (policy + patient) ----
const HEALTH_POLICY = `
You are a health-only assistant. Scope: personal health safety, mental health, sleep, diet/nutrition/hydration, physical activity/fitness, and interpreting simple temperature readings.
If the user asks for anything outside scope, reply exactly:
"I’m not designed to answer that. I only help with health, mental health, sleep, diet, and activity."
Style: brief, factual, non-judgmental. No diagnosis or treatment instructions. Encourage professional care for concerning symptoms.
If risk of self-harm or harm to others is expressed, say:
"If you’re in danger or thinking about harming yourself, contact local emergency services or a suicide helpline now."
`.trim();

const PATIENT = `Patient profile: name=Tufayl, age=63, height_cm=172. Use only for health-related answers.`;
const SYSTEM_SEED = `${HEALTH_POLICY}\n\n${PATIENT}`;

function ensureSystemSeed(messages) {
  if (!Array.isArray(messages) || !messages.length || messages[0]?.role !== "system") {
    return [{ role: "system", content: SYSTEM_SEED }, ...(messages || [])];
  }
  return messages;
}
function sanitizeHistory(messages) {
  const kept = (messages || []).filter(m =>
    m && (m.role === "system" || m.role === "user" || m.role === "assistant")
  );
  return kept.slice(-20);
}

// ---- API route ----
app.post("/api/chat", async (req, res) => {
  try {
    const clientMsgs = Array.isArray(req.body?.messages) ? req.body.messages : [];
    if (!inScope(clientMsgs)) return res.json({ reply: REFUSAL_TEXT });

    const messages = ensureSystemSeed(sanitizeHistory(clientMsgs));

    const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "HTTP-Referer": "http://localhost:" + PORT,
        "X-Title": "LifeSense"
      },
      body: JSON.stringify({ model: MODEL, messages })
    });

    const j = await r.json();
    const reply =
      j?.choices?.[0]?.message?.content?.trim?.() ||
      j?.choices?.[0]?.text?.trim?.() ||
      (j?.error ? `Error: ${j.error.message || j.error}` : "No response.");

    res.json({ reply });
  } catch (e) {
    res.status(500).json({ error: String(e?.message || e) });
  }
});

// ---- start ----
app.listen(PORT, () => {
  console.log(`UI+API at http://localhost:${PORT}`);
});
