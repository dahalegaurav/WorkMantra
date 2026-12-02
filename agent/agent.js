
const emailWriter = require("../tools/emailWriter");

async function askOllama(prompt) {
    const response = await fetch(
        "http://localhost:11434/api/chat",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: "gemma3:1b",
                messages: [
                    {
                        role: "user",
                        content: prompt
                    }
                ],
                stream: false
            })
        }
    );

    if (!response.ok) {
        throw new Error("Could not connect to Ollama.");
    }

    const data = await response.json();
    return data.message.content;
}

async function identifyTask(userMessage) {
    const prompt = `
You are the task classifier for BriefPilot AI.

Choose exactly one task:

1. email_writer
2. general_chat

Rules:
- Choose email_writer when the user asks to write, draft,
  rewrite or improve a professional email.
- Choose general_chat for all other requests.
- Return ONLY valid JSON.
- Do not add explanations.

Example:
{"task":"email_writer"}

User request: ${JSON.stringify(userMessage)}
`;

    const result = await askOllama(prompt);

    try {
        const jsonText = result.match(/\{[\s\S]*\}/)?.[0];

        if (!jsonText) {
            return "general_chat";
        }

        const parsed = JSON.parse(jsonText);

        if (
            parsed.task === "email_writer" ||
            parsed.task === "general_chat"
        ) {
            return parsed.task;
        }

        return "general_chat";

    } catch (error) {
        return "general_chat";
    }
}

async function runAgent(userMessage) {

    // 1. Understand the user's request
    const selectedTask = await identifyTask(userMessage);

    // 2. Select and execute the correct tool
    if (selectedTask === "email_writer") {

        const result = await emailWriter(userMessage);

        return {
            success: true,
            selectedTool: "email_writer",
            response: result
        };
    }

    // 3. If no specialized tool matches, use general AI
    const result = await askOllama(userMessage);

    return {
        success: true,
        selectedTool: "general_chat",
        response: result
    };
}

module.exports = runAgent;
