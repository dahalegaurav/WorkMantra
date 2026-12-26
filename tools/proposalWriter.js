
async function proposalWriter(userMessage) {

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
You are WorkMantra's professional
business proposal writing assistant.

Your responsibility is to create clear,
structured and persuasive business proposals.

MANDATORY PROPOSAL STRUCTURE:

1. Proposal Title
2. Prepared For
3. Prepared By
4. Executive Summary
5. Project Objectives
6. Scope of Work
7. Project Deliverables
8. Project Timeline
9. Budget and Pricing
10. Terms and Conditions
11. Conclusion

STRICT RULES:

- Generate exactly one complete proposal.
- Use clear section headings.
- Use professional business language.
- Follow the requested proposal type.
- Follow the requested tone and length.
- Preserve all user-provided information.
- Never invent client or company names.
- Never invent prices or project timelines.
- Never invent contractual commitments.
- Use placeholders for missing information.
- Mark suggested terms as subject to approval.
- Do not insert WorkMantra or BriefPilot
  as the sender's company.
- Avoid unnecessary repetition.
- Return only the proposal content.
- Do not add AI explanations.
`
                    },

                    {
                        role: "user",
                        content: userMessage
                    }

                ],

                stream: false,

                options: {
                    temperature: 0.5,
                    num_predict: 2048
                }

            })

        }
    );

    if (!response.ok) {

        throw new Error(
            "Proposal writing tool failed."
        );

    }

    const data = await response.json();

    if (!data.message?.content?.trim()) {

        throw new Error(
            "AI returned an empty proposal."
        );

    }

    return data.message.content;

}

module.exports = proposalWriter;
