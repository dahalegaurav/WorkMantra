

const express = require("express");
const runAgent = require("./agent/agent");
const app = express();
const PORT = 3000;

app.use(express.json());

app.get("/", (req, res) => {
    res.redirect("/login.html");
});

// Serve frontend files
app.use(express.static("public"));

// Real AI Agent route

app.post("/api/agent", async (req, res) => {
    try {
        const { message } = req.body;

        if (!message || typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide an instruction."
            });
        }

        // Send the request to our AI Agent
        const result = await runAgent(message.trim());

        res.json({
            success: true,
            originalMessage: message,
            selectedTool: result.selectedTool,
            aiResponse: result.response
        });

    } catch (error) {
        console.error("Agent Error:", error);

        res.status(500).json({
            success: false,
            message: "BriefPilot Agent encountered an error."
        });
    }
});


// Start server
app.listen(PORT, () => {
    console.log(`BriefPilot AI running at http://localhost:${PORT}`);
});
