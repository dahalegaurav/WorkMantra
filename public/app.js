
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");
const messages = document.getElementById("messages");
const welcome = document.getElementById("welcome");
const chatArea = document.getElementById("chatArea");
const newChat = document.getElementById("newChat");

let isLoading = false;

// Display a user message
function addMessage(text, type) {
    const message = document.createElement("div");
    message.className = `message ${type}`;

    const label = document.createElement("div");
    label.className = "message-label";
    label.textContent = type === "user-message"
        ? "YOU"
        : "BRIEFPILOT AI";

    const content = document.createElement("div");
    content.textContent = text;

    message.appendChild(label);
    message.appendChild(content);
    messages.appendChild(message);

    chatArea.scrollTop = chatArea.scrollHeight;
}

// Display AI response with selected tool information
function addAgentMessage(text, selectedTool) {
    const message = document.createElement("div");
    message.className = "message ai-message";

    const label = document.createElement("div");
    label.className = "message-label";
    label.textContent = "BRIEFPILOT AI";

    const toolInfo = document.createElement("div");
    toolInfo.className = "agent-tool";

    const toolName = document.createElement("span");
    toolName.className = "tool-name";

    const toolLabels = {
        email_writer: "Email Writer",
        general_chat: "General Chat"
    };

    toolName.textContent =
        "Agent selected: " +
        (toolLabels[selectedTool] || "General Chat");

    toolInfo.appendChild(toolName);

    const content = document.createElement("div");
    content.className = "agent-response";
    content.innerHTML = formatMarkdown(text);

    message.appendChild(label);
    message.appendChild(toolInfo);
    message.appendChild(content);

    messages.appendChild(message);

    chatArea.scrollTop = chatArea.scrollHeight;
}

// Safely format basic AI-generated Markdown
function formatMarkdown(text) {

    function escapeHTML(value) {
        return value.replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    function formatInline(value) {
        let safe = escapeHTML(value);

        safe = safe.replace(/`([^`]+)`/g, "<code>$1</code>");
        safe = safe.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
        safe = safe.replace(/\*(.*?)\*/g, "<em>$1</em>");

        return safe;
    }

    const lines = text.split(/\r?\n/);
    const output = [];
    let paragraph = [];
    let inList = false;

    function closeParagraph() {
        if (paragraph.length) {
            output.push(
                `<p>${paragraph.map(formatInline).join("<br>")}</p>`
            );
            paragraph = [];
        }
    }

    function closeList() {
        if (inList) {
            output.push("</ul>");
            inList = false;
        }
    }

    for (const line of lines) {
        const trimmed = line.trim();

        if (!trimmed) {
            closeParagraph();
            closeList();
            continue;
        }

        const heading = trimmed.match(/^(#{1,3})\s+(.+)$/);

        if (heading) {
            closeParagraph();
            closeList();

            const level = heading[1].length;
            output.push(
                `<h${level}>${formatInline(heading[2])}</h${level}>`
            );
            continue;
        }

        if (/^[-*]\s+/.test(trimmed)) {
            closeParagraph();

            if (!inList) {
                output.push("<ul>");
                inList = true;
            }

            output.push(
                `<li>${formatInline(trimmed.replace(/^[-*]\s+/, ""))}</li>`
            );
            continue;
        }

        closeList();
        paragraph.push(trimmed);
    }

    closeParagraph();
    closeList();

    return output.join("");
}


// Send message to backend
async function sendMessage(customMessage) {
    const message = (customMessage || userInput.value).trim();

    if (!message || isLoading) return;

    welcome.style.display = "none";

    addMessage(message, "user-message");

    userInput.value = "";

    isLoading = true;
    sendBtn.disabled = true;

    const loading = document.createElement("div");
    loading.className = "typing";
    loading.textContent = "BriefPilot Agent is thinking...";
    messages.appendChild(loading);

    try {
        const response = await fetch("/api/agent", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: message
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Request failed");
        }

        if (!data.aiResponse) {
            throw new Error("The AI did not return a response.");
        }

        loading.remove();

        addAgentMessage(
            data.aiResponse,
            data.selectedTool
        );

    } catch (error) {
        loading.remove();

        addMessage(
            "Sorry, something went wrong: " + error.message,
            "ai-message"
        );

    } finally {
        isLoading = false;
        sendBtn.disabled = false;
        userInput.focus();
    }
}

// Send button
sendBtn.addEventListener("click", () => {
    sendMessage();
});

// Enter to send, Shift + Enter for a new line
userInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
});

// Suggested prompts
document.querySelectorAll(".suggestion").forEach(button => {
    button.addEventListener("click", () => {
        const prompt = button.dataset.prompt;
        sendMessage(prompt);
    });
});

// New conversation
newChat.addEventListener("click", () => {
    messages.innerHTML = "";
    welcome.style.display = "block";
    userInput.value = "";
    userInput.focus();
});

console.log("BriefPilot AI Agent frontend loaded successfully!");
