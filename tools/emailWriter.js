
async function emailWriter(userMessage) {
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
                        role: "system",
                        content: `
You are BriefPilot's professional email writing tool.

Your job:
- Write clear professional emails.
- Use correct grammar.
- Keep the message relevant to the user's request.
- Use a suitable subject line.
- Avoid unnecessary explanations.
- Never invent names, dates or facts.
`
                    },
                    {
                        role: "user",
                        content: userMessage
                    }
                ],
                stream: false
            })
        }
    );

    if (!response.ok) {
        throw new Error("Email writing tool failed.");
    }

    const data = await response.json();

    return data.message.content;
}

module.exports = emailWriter;
