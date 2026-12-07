const express = require("express");
const fs = require("node:fs/promises");
const path = require("node:path");

const app = express();
const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, "public");
const DATA_DIR = path.join(__dirname, "data");
const MESSAGES_FILE = path.join(DATA_DIR, "messages.json");

app.use(express.json());
app.use(express.static(PUBLIC_DIR));

app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "Portfolio backend is running." });
});

app.post("/api/messages", async (req, res) => {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ success: false, message: "Request body must be a JSON object." });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (!name) {
    return res.status(400).json({ success: false, message: "Name is required." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ success: false, message: "Please provide a valid email address." });
  }
  if (!message) {
    return res.status(400).json({ success: false, message: "Message is required." });
  }

  try {
    await saveMessage({
      name,
      email,
      message,
      timestamp: new Date().toISOString(),
    });
    return res.status(201).json({ success: true, message: "Message saved successfully." });
  } catch (error) {
    console.error("Could not save contact message:", error);
    return res.status(500).json({ success: false, message: "Could not save your message. Please try again later." });
  }
});

app.use("/api", (req, res) => {
  res.status(404).json({ success: false, message: "API endpoint not found." });
});

app.use((error, req, res, next) => {
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "Request body must contain valid JSON." });
  }

  console.error("Unexpected server error:", error);
  return res.status(500).json({ success: false, message: "An unexpected server error occurred." });
});

let pendingWrites = Promise.resolve();

function saveMessage(message) {
  const saveOperation = pendingWrites.then(async () => {
    const contents = await fs.readFile(MESSAGES_FILE, "utf8");
    const messages = JSON.parse(contents);
    if (!Array.isArray(messages)) {
      throw new Error("Message storage must contain a JSON array.");
    }

    messages.push(message);
    await fs.writeFile(MESSAGES_FILE, `${JSON.stringify(messages, null, 2)}\n`, "utf8");
  });

  pendingWrites = saveOperation.then(() => undefined, () => undefined);
  return saveOperation;
}

async function initializeStorage() {
  await fs.mkdir(DATA_DIR, { recursive: true });

  try {
    await fs.writeFile(MESSAGES_FILE, "[]\n", { encoding: "utf8", flag: "wx" });
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
  }
}

initializeStorage()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Portfolio server is running at http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Could not initialize message storage:", error);
    process.exitCode = 1;
  });
