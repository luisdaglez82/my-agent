import Anthropic from "@anthropic-ai/sdk";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STATE_FILE = path.join(__dirname, "../state/agent_state.json");
const SKILLS_DIR = path.join(__dirname, "../skills");

function loadState() {
  if (fs.existsSync(STATE_FILE)) {
    return JSON.parse(fs.readFileSync(STATE_FILE, "utf8"));
  }
  return {
    agent_name: "MyAgent",
    created_at: new Date().toISOString(),
    conversation_history: [],
    active_tasks: [],
    variables: {},
    last_updated: null,
  };
}

function saveState(state) {
  state.last_updated = new Date().toISOString();
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
}

async function loadSkills() {
  const skills = {};
  if (!fs.existsSync(SKILLS_DIR)) return skills;
  const files = fs.readdirSync(SKILLS_DIR).filter((f) => f.endsWith(".js"));
  for (const file of files) {
    const skillName = file.replace(".js", "");
    const mod = await import(path.join(SKILLS_DIR, file));
    skills[skillName] = mod.default;
    console.log(`✅ Loaded skill: ${skillName}`);
  }
  return skills;
}

async function runAgent() {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const state = loadState();
  const skills = await loadSkills();

  console.log(`🤖 Agent started. History: ${state.conversation_history.length} messages.`);

  const skillList = Object.keys(skills).join(", ") || "none";
  const systemPrompt = `You are a helpful AI agent.
Available skills: ${skillList}.
You have memory of past conversations. Be consistent.`;

  // Replace this with your actual input (webhook, CLI, etc.)
  const userMessage = "Hello, what do you remember?";

  state.conversation_history.push({ role: "user", content: userMessage });

  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    system: systemPrompt,
    messages: state.conversation_history,
  });

  const assistantMessage = response.content[0].text;
  state.conversation_history.push({ role: "assistant", content: assistantMessage });

  if (state.conversation_history.length > 50) {
    state.conversation_history = state.conversation_history.slice(-50);
  }

  console.log(`🗣️  Agent: ${assistantMessage}`);
  saveState(state);
  console.log("💾 State saved.");
}

runAgent().catch(console.error);
