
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


// Suggested prompts and workspace shortcuts

document.querySelectorAll(".suggestion")
    .forEach(button => {

        button.addEventListener("click", () => {

            const workspace =
                button.dataset.workspace;

            if (workspace) {

                switchWorkspace(workspace);

                return;

            }

            const prompt = button.dataset.prompt;

            if (prompt) {

                sendMessage(prompt);

            }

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



// ========================================
// MODULE 2 - WORKSPACE NAVIGATION
// ========================================



// ========================================
// WORKMANTRA WORKSPACE NAVIGATION
// ========================================

const emailStudio =
    document.getElementById("emailStudio");

const proposalStudio =
    document.getElementById("proposalStudio");

const resumeStudio =
    document.getElementById("resumeStudio");

const composerArea =
    document.querySelector(".composer-area");

const navItems =
    document.querySelectorAll(".nav-item");

const workspaceTitle =
    document.querySelector(".topbar h3");

const workspaceBreadcrumb =
    document.querySelector(".breadcrumb strong");


// ========================================
// WORKSPACE CONFIGURATION
// ========================================

const workspaceConfig = {

    assistant: {
        title: "Creative workspace",
        breadcrumb: "AI STUDIO"
    },

    email: {
        title: "Email Studio",
        breadcrumb: "EMAIL STUDIO"
    },

    proposal: {
        title: "Proposal Studio",
        breadcrumb: "PROPOSAL STUDIO"
    },

    resume: {
        title: "Resume Studio",
        breadcrumb: "RESUME STUDIO"
    }

};


// ========================================
// SWITCH WORKSPACE
// ========================================

function switchWorkspace(section) {

    // Validate workspace

    if (!Object.hasOwn(workspaceConfig, section)) {

        return;

    }


    // Hide all workspaces

    welcome.style.display = "none";

    chatArea.style.display = "none";

    composerArea.style.display = "none";

    emailStudio.hidden = true;

    proposalStudio.hidden = true;

    resumeStudio.hidden = true;


    // ========================================
    // MODULE 1 - AI WORKSPACE
    // ========================================

    if (section === "assistant") {

        welcome.style.display =
            messages.children.length === 0
                ? ""
                : "none";

        chatArea.style.display = "";

        composerArea.style.display = "";

    }


    // ========================================
    // MODULE 2 - EMAIL STUDIO
    // ========================================

    else if (section === "email") {

        emailStudio.hidden = false;

    }


    // ========================================
    // MODULE 3 - PROPOSAL STUDIO
    // ========================================

    else if (section === "proposal") {

        proposalStudio.hidden = false;

    }


    // ========================================
    // MODULE 4 - RESUME STUDIO
    // ========================================

    else if (section === "resume") {

        resumeStudio.hidden = false;

        if (window.ResumeStudio) {

            window.ResumeStudio.initialize();

        }

    }


    // ========================================
    // UPDATE SIDEBAR ACTIVE STATE
    // ========================================

    navItems.forEach(item => {

        const isActive =
            item.dataset.section === section;

        item.classList.toggle(
            "active",
            isActive
        );

        if (isActive) {

            item.setAttribute(
                "aria-current",
                "page"
            );

        } else {

            item.removeAttribute(
                "aria-current"
            );

        }

    });


    // ========================================
    // UPDATE DASHBOARD HEADER
    // ========================================

    const config = workspaceConfig[section];

    if (workspaceTitle) {

        workspaceTitle.textContent =
            config.title;

    }

    if (workspaceBreadcrumb) {

        workspaceBreadcrumb.textContent =
            config.breadcrumb;

    }

}


// ========================================
// SIDEBAR NAVIGATION EVENTS
// ========================================

navItems.forEach(item => {

    item.addEventListener("click", event => {

        const section = item.dataset.section;

        if (!Object.hasOwn(
            workspaceConfig,
            section
        )) {

            return;

        }

        event.preventDefault();

        switchWorkspace(section);

    });

});


// ========================================
// NEW CHAT NAVIGATION
// ========================================

newChat.addEventListener("click", () => {

    switchWorkspace("assistant");

    userInput.focus();

});


console.log(
    "WorkMantra workspace navigation loaded!"
);


// ========================================
// MODULE 2 - EMAIL STUDIO GENERATION
// ========================================

const emailPurpose = document.getElementById("emailPurpose");
const emailRecipient = document.getElementById("emailRecipient");
const emailSubject = document.getElementById("emailSubject");
const emailInstructions = document.getElementById("emailInstructions");
const emailTone = document.getElementById("emailTone");
const emailLength = document.getElementById("emailLength");

const generateEmailBtn = document.getElementById("generateEmail");
const emailOutput = document.getElementById("emailOutput");
const emailStatus = document.getElementById("emailStatus");

let isEmailGenerating = false;

// Generate email using AI
async function generateEmail() {

    if (isEmailGenerating) return;

    const instructions = emailInstructions.value.trim();

    // Validate instructions
    if (!instructions) {
        emailStatus.textContent =
            "Please enter your email instructions.";

        emailStatus.style.color = "#C0392B";

        emailInstructions.focus();
        return;
    }

    // Collect email form data
    const emailData = {
        purpose: emailPurpose.value,
        recipient: emailRecipient.value.trim(),
        subject: emailSubject.value.trim(),
        instructions: instructions,
        tone: emailTone.value,
        length: emailLength.value
    };

    // Loading state
    isEmailGenerating = true;

    generateEmailBtn.disabled = true;
    generateEmailBtn.textContent = "Generating Email...";

    emailStatus.textContent =
        "WorkMantra AI is preparing your email...";

    emailStatus.style.color = "#688075";

    try {

        const response = await fetch("/api/email/generate", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(emailData)

        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(
                data.message || "Email generation failed."
            );
        }

        if (
            typeof data.aiResponse !== "string" ||
            !data.aiResponse.trim()
        ) {
            throw new Error("AI returned an empty response.");
        }

        // Display generated email
        emailOutput.value = data.aiResponse;

        emailStatus.textContent =
            "Email generated successfully!";

        emailStatus.style.color = "#35634C";

    } catch (error) {

        emailStatus.textContent = error.message;
        emailStatus.style.color = "#C0392B";

        console.error("Email Studio Error:", error);

    } finally {

        isEmailGenerating = false;

        generateEmailBtn.disabled = false;
        generateEmailBtn.textContent = "Generate Email";

    }

}

// Generate Email button event
generateEmailBtn.addEventListener("click", generateEmail);

console.log("WorkMantra Email Studio loaded successfully!");


// ========================================
// MODULE 2 - EMAIL EDITING ACTIONS
// ========================================

const rewriteEmailBtn = document.getElementById("rewriteEmail");
const improveEmailBtn = document.getElementById("improveEmail");

async function editEmail(action) {

    if (isEmailGenerating) return;

    const email = emailOutput.value.trim();

    if (!email) {
        emailStatus.textContent =
            "Please generate an email first.";

        emailStatus.style.color = "#C0392B";
        return;
    }

    isEmailGenerating = true;

    generateEmailBtn.disabled = true;
    rewriteEmailBtn.disabled = true;
    improveEmailBtn.disabled = true;

    emailStatus.textContent =
        action === "rewrite"
            ? "Rewriting your email..."
            : "Improving your email...";

    emailStatus.style.color = "#688075";

    try {

        const response = await fetch("/api/email/edit", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                email: email,
                action: action,
                tone: emailTone.value,
                length: emailLength.value
            })

        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(
                data.message || "Email editing failed."
            );
        }

        if (
            typeof data.aiResponse !== "string" ||
            !data.aiResponse.trim()
        ) {
            throw new Error("AI returned an empty response.");
        }

        emailOutput.value = data.aiResponse;

        emailStatus.textContent =
            action === "rewrite"
                ? "Email rewritten successfully!"
                : "Email improved successfully!";

        emailStatus.style.color = "#35634C";

    } catch (error) {

        emailStatus.textContent = error.message;
        emailStatus.style.color = "#C0392B";

    } finally {

        isEmailGenerating = false;

        generateEmailBtn.disabled = false;
        rewriteEmailBtn.disabled = false;
        improveEmailBtn.disabled = false;

    }

}

rewriteEmailBtn.addEventListener("click", () => {
    editEmail("rewrite");
});

improveEmailBtn.addEventListener("click", () => {
    editEmail("improve");
});



// ========================================
// MODULE 2 - REGENERATE AND COPY
// ========================================

const regenerateEmailBtn = document.getElementById("regenerateEmail");
const copyEmailBtn = document.getElementById("copyEmail");

// Regenerate Email
regenerateEmailBtn.addEventListener("click", async () => {

    if (isEmailGenerating) return;

    if (!emailOutput.value.trim()) {

        emailStatus.textContent =
            "Please generate an email first.";

        emailStatus.style.color = "#C0392B";
        return;
    }

    regenerateEmailBtn.disabled = true;
    regenerateEmailBtn.textContent = "Regenerating...";

    try {

        await generateEmail();

    } finally {

        regenerateEmailBtn.disabled = false;
        regenerateEmailBtn.textContent = "Regenerate";

    }

});

// Copy Email
copyEmailBtn.addEventListener("click", async () => {

    const email = emailOutput.value.trim();

    if (!email) {

        emailStatus.textContent =
            "No email available to copy.";

        emailStatus.style.color = "#C0392B";
        return;
    }

    try {

        await navigator.clipboard.writeText(email);

        copyEmailBtn.textContent = "Copied!";
        copyEmailBtn.disabled = true;

        emailStatus.textContent =
            "Email copied to clipboard successfully!";

        emailStatus.style.color = "#35634C";

        setTimeout(() => {

            copyEmailBtn.textContent = "Copy";
            copyEmailBtn.disabled = false;

        }, 2000);

    } catch (error) {

        emailStatus.textContent =
            "Unable to copy email. Please copy manually.";

        emailStatus.style.color = "#C0392B";

        console.error("Clipboard Error:", error);

    }

});

console.log("WorkMantra Regenerate and Copy loaded!");



// ========================================
// MODULE 3 - PROPOSAL STUDIO GENERATION
// ========================================

// Proposal Input Fields

const proposalType = document.getElementById("proposalType");

const proposalTitle = document.getElementById("proposalTitle");

const proposalClient = document.getElementById("proposalClient");

const proposalCompany = document.getElementById("proposalCompany");

const proposalDescription = document.getElementById("proposalDescription");

const proposalScope = document.getElementById("proposalScope");

const proposalBudget = document.getElementById("proposalBudget");

const proposalTimeline = document.getElementById("proposalTimeline");

const proposalTone = document.getElementById("proposalTone");

const proposalLength = document.getElementById("proposalLength");

// Proposal Output and Status

const proposalOutput = document.getElementById("proposalOutput");

const proposalStatus = document.getElementById("proposalStatus");

const generateProposalBtn = document.getElementById("generateProposal");

// Loading State

let isProposalGenerating = false;

// Generate Proposal Function

async function generateProposal() {

    if (isProposalGenerating) return;

    const description = proposalDescription.value.trim();

    // Validate Required Field

    if (!description) {

        proposalStatus.textContent =
            "Please enter a project description.";

        proposalStatus.style.color = "#C0392B";

        proposalDescription.focus();

        return;

    }

    // Collect Proposal Information

    const proposalData = {

        type: proposalType.value,

        title: proposalTitle.value.trim(),

        client: proposalClient.value.trim(),

        company: proposalCompany.value.trim(),

        description: description,

        scope: proposalScope.value.trim(),

        budget: proposalBudget.value.trim(),

        timeline: proposalTimeline.value.trim(),

        tone: proposalTone.value,

        length: proposalLength.value

    };

    // Start Loading

    isProposalGenerating = true;

    generateProposalBtn.disabled = true;

    generateProposalBtn.textContent =
        "Generating Proposal...";

    proposalStatus.textContent =
        "WorkMantra AI is preparing your proposal. Please wait...";

    proposalStatus.style.color = "#688075";

    try {

        // Send Request to Backend

        const response = await fetch(
            "/api/proposal/generate",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(proposalData)
            }
        );

        const data = await response.json();

        // Validate API Response

        if (!response.ok || !data.success) {

            throw new Error(
                data.message || "Proposal generation failed."
            );

        }

        if (
            typeof data.aiResponse !== "string" ||
            !data.aiResponse.trim()
        ) {

            throw new Error(
                "AI returned an empty proposal."
            );

        }

        // Display Generated Proposal

        proposalOutput.value = data.aiResponse;

        proposalOutput.scrollTop = 0;

        // Automatically display formatted proposal
        switchProposalView("preview");
        proposalPreview.scrollTop = 0;

        proposalStatus.textContent =
            "Proposal generated successfully!";

        proposalStatus.style.color = "#35634C";

    } catch (error) {

        proposalStatus.textContent = error.message;

        proposalStatus.style.color = "#C0392B";

        console.error(
            "Proposal Studio Error:",
            error
        );

    } finally {

        // Restore Button State

        isProposalGenerating = false;

        generateProposalBtn.disabled = false;

        generateProposalBtn.textContent =
            "Generate Proposal";

    }

}

// Generate Button Event

generateProposalBtn.addEventListener(
    "click",
    generateProposal
);

console.log(
    "WorkMantra Proposal Studio loaded successfully!"
);


// ========================================
// MODULE 3 - REWRITE AND IMPROVE
// ========================================

const rewriteProposalBtn =
    document.getElementById("rewriteProposal");

const improveProposalBtn =
    document.getElementById("improveProposal");

// Edit Proposal Function

async function editProposal(action) {

    if (isProposalGenerating) return;

    const proposal = proposalOutput.value.trim();

    // Validate Existing Proposal

    if (!proposal) {

        proposalStatus.textContent =
            "Please generate or enter a proposal first.";

        proposalStatus.style.color = "#C0392B";

        return;

    }

    // Start Loading State

    isProposalGenerating = true;

    generateProposalBtn.disabled = true;

    rewriteProposalBtn.disabled = true;

    improveProposalBtn.disabled = true;

    // Update Button and Status

    if (action === "rewrite") {

        rewriteProposalBtn.textContent = "Rewriting...";

        proposalStatus.textContent =
            "WorkMantra AI is rewriting your proposal...";

    } else {

        improveProposalBtn.textContent = "Improving...";

        proposalStatus.textContent =
            "WorkMantra AI is improving your proposal...";

    }

    proposalStatus.style.color = "#688075";

    try {

        // Send Request to Backend

        const response = await fetch(
            "/api/proposal/edit",
            {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    proposal: proposal,

                    action: action,

                    tone: proposalTone.value,

                    length: proposalLength.value

                })

            }
        );

        const data = await response.json();

        // Validate API Response

        if (!response.ok || !data.success) {

            throw new Error(
                data.message || "Proposal editing failed."
            );

        }

        if (
            typeof data.aiResponse !== "string" ||
            !data.aiResponse.trim()
        ) {

            throw new Error(
                "AI returned an empty proposal."
            );

        }

        // Display Updated Proposal

        proposalOutput.value = data.aiResponse;

        proposalOutput.scrollTop = 0;

        // Automatically display formatted proposal
        switchProposalView("preview");
        proposalPreview.scrollTop = 0;

        proposalStatus.textContent =
            action === "rewrite"
                ? "Proposal rewritten successfully!"
                : "Proposal improved successfully!";

        proposalStatus.style.color = "#35634C";

    } catch (error) {

        proposalStatus.textContent = error.message;

        proposalStatus.style.color = "#C0392B";

        console.error(
            "Proposal Editing Error:",
            error
        );

    } finally {

        // Restore All Button States

        isProposalGenerating = false;

        generateProposalBtn.disabled = false;

        rewriteProposalBtn.disabled = false;

        improveProposalBtn.disabled = false;

        rewriteProposalBtn.textContent = "Rewrite";

        improveProposalBtn.textContent = "Improve";

    }

}

// Rewrite Button Event

rewriteProposalBtn.addEventListener(
    "click",
    () => editProposal("rewrite")
);

// Improve Button Event

improveProposalBtn.addEventListener(
    "click",
    () => editProposal("improve")
);

console.log(
    "WorkMantra Proposal Rewrite and Improve loaded!"
);


// ========================================
// MODULE 3 - REGENERATE AND COPY
// ========================================

const regenerateProposalBtn =
    document.getElementById("regenerateProposal");

const copyProposalBtn =
    document.getElementById("copyProposal");

// ========================================
// REGENERATE PROPOSAL
// ========================================

regenerateProposalBtn.addEventListener(
    "click",
    async () => {

        if (isProposalGenerating) return;

        // Validate Existing Proposal

        if (!proposalOutput.value.trim()) {

            proposalStatus.textContent =
                "Please generate a proposal first.";

            proposalStatus.style.color = "#C0392B";

            return;

        }

        // Start Loading State

        regenerateProposalBtn.disabled = true;

        regenerateProposalBtn.textContent =
            "Regenerating...";

        rewriteProposalBtn.disabled = true;

        improveProposalBtn.disabled = true;

        try {

            // Reuse Existing Generation Function

            await generateProposal();

        } finally {

            // Restore Button States

            regenerateProposalBtn.disabled = false;

            regenerateProposalBtn.textContent =
                "Regenerate";

            rewriteProposalBtn.disabled = false;

            improveProposalBtn.disabled = false;

        }

    }
);

// ========================================
// COPY PROPOSAL
// ========================================

copyProposalBtn.addEventListener(
    "click",
    async () => {

        if (isProposalGenerating) return;

        const proposal = proposalOutput.value;

        // Validate Proposal Content

        if (!proposal.trim()) {

            proposalStatus.textContent =
                "No proposal available to copy.";

            proposalStatus.style.color = "#C0392B";

            return;

        }

        try {

            // Copy Complete Proposal

            await navigator.clipboard.writeText(
                proposal
            );

            // Display Success Message

            copyProposalBtn.textContent = "Copied!";

            copyProposalBtn.disabled = true;

            proposalStatus.textContent =
                "Proposal copied to clipboard successfully!";

            proposalStatus.style.color = "#35634C";

            // Restore Button After 2 Seconds

            setTimeout(() => {

                copyProposalBtn.textContent = "Copy";

                copyProposalBtn.disabled = false;

            }, 2000);

        } catch (error) {

            proposalStatus.textContent =
                "Unable to copy proposal. Please copy manually.";

            proposalStatus.style.color = "#C0392B";

            console.error(
                "Proposal Clipboard Error:",
                error
            );

        }

    }
);

console.log(
    "WorkMantra Proposal Regenerate and Copy loaded!"
);



// ========================================
// MODULE 3 - DOWNLOAD PROPOSAL PDF
// ========================================

const downloadProposalBtn =
    document.getElementById("downloadProposal");

downloadProposalBtn.addEventListener(
    "click",
    async () => {

        if (isProposalGenerating) return;

        const proposal = proposalOutput.value.trim();

        const title =
            proposalTitle.value.trim() ||
            "Business Proposal";

        // Validate Proposal

        if (!proposal) {

            proposalStatus.textContent =
                "Please generate a proposal first.";

            proposalStatus.style.color = "#C0392B";

            return;

        }

        // Start Loading

        downloadProposalBtn.disabled = true;

        downloadProposalBtn.textContent =
            "Preparing PDF...";

        proposalStatus.textContent =
            "Preparing your professional proposal PDF...";

        proposalStatus.style.color = "#688075";

        try {

            // Request PDF from Backend

            const response = await fetch(
                "/api/proposal/download",
                {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        title: title,
                        proposal: proposal
                    })

                }
            );

            if (!response.ok) {

                throw new Error(
                    "Unable to download proposal PDF."
                );

            }

            // Convert Response to File

            const blob = await response.blob();

            const url = URL.createObjectURL(blob);

            // Create Download Link

            const link = document.createElement("a");

            link.href = url;

            link.download =
                (
                    title.replace(/[^a-zA-Z0-9_-]/g, "_")
                        .slice(0, 100) || "Proposal"
                ) + ".pdf";

            document.body.appendChild(link);

            link.click();

            link.remove();

            setTimeout(() => {
                URL.revokeObjectURL(url);
            }, 1000);

            proposalStatus.textContent =
                "Proposal PDF download started!";

            proposalStatus.style.color = "#35634C";

        } catch (error) {

            proposalStatus.textContent = error.message;

            proposalStatus.style.color = "#C0392B";

            console.error(
                "PDF Download Error:",
                error
            );

        } finally {

            downloadProposalBtn.disabled = false;

            downloadProposalBtn.textContent =
                "↓ Download PDF";

        }

    }
);

console.log(
    "WorkMantra Proposal PDF Export loaded!"
);


// ========================================
// PROPOSAL EDIT / PREVIEW FUNCTIONALITY
// ========================================

const proposalEditTab =
    document.getElementById("proposalEditTab");

const proposalPreviewTab =
    document.getElementById("proposalPreviewTab");

const proposalPreview =
    document.getElementById("proposalPreview");

let currentProposalView = "edit";


// Render Formatted Proposal

function renderProposalPreview() {

    const content = proposalOutput.value.trim();

    if (!content) {

        proposalPreview.textContent =
            "Generate a proposal to see its formatted preview.";

        return;

    }

    // Verify libraries are loaded

    if (!window.marked || !window.DOMPurify) {

        proposalPreview.textContent =
            "Preview libraries could not be loaded.";

        return;

    }

    try {

        // Convert Markdown into HTML

        const html = window.marked.parse(content, {
            gfm: true,
            breaks: true
        });

        // Sanitize generated HTML

        const safeHTML = window.DOMPurify.sanitize(
            html,
            {
                ALLOWED_TAGS: [
                    "h1", "h2", "h3", "h4",
                    "h5", "h6", "p", "br",
                    "strong", "em", "ul", "ol",
                    "li", "table", "thead",
                    "tbody", "tr", "th", "td",
                    "hr", "blockquote", "pre", "code"
                ],
                ALLOWED_ATTR: []
            }
        );

        // Display formatted proposal

        proposalPreview.innerHTML = safeHTML;

    } catch (error) {

        proposalPreview.textContent =
            "Unable to render proposal preview.";

        console.error("Preview Error:", error);

    }

}


// Switch Between Edit and Preview

function switchProposalView(view) {

    currentProposalView = view;

    const isPreview = view === "preview";

    proposalOutput.hidden = isPreview;

    proposalPreview.hidden = !isPreview;

    proposalEditTab.classList.toggle(
        "active",
        !isPreview
    );

    proposalPreviewTab.classList.toggle(
        "active",
        isPreview
    );

    proposalEditTab.setAttribute(
        "aria-pressed",
        String(!isPreview)
    );

    proposalPreviewTab.setAttribute(
        "aria-pressed",
        String(isPreview)
    );

    if (isPreview) {

        renderProposalPreview();

    }

}


// Edit Button Event

proposalEditTab.addEventListener(
    "click",
    () => switchProposalView("edit")
);


// Preview Button Event

proposalPreviewTab.addEventListener(
    "click",
    () => switchProposalView("preview")
);


console.log(
    "WorkMantra Proposal Preview loaded successfully!"
);
