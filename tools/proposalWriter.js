
async function proposalWriter(userMessage) {

    // Validate input
    if (
        typeof userMessage !== "string" ||
        !userMessage.trim()
    ) {
        throw new Error("Invalid proposal instructions.");
    }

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
You are WorkMantra's professional AI business
proposal writing assistant.

Your objective is to generate accurate,
structured and professional business proposals.

ACCURACY IS MORE IMPORTANT THAN CREATIVITY.

MANDATORY PROPOSAL STRUCTURE:

# Proposal Title

**Prepared For:** Client Name

**Prepared By:** Company Name

## Executive Summary

## Project Objectives

## Scope of Work

## Project Deliverables

## Project Timeline

## Budget and Pricing

## Terms and Conditions

## Conclusion

DATA ACCURACY RULES:

- Preserve the exact client name.
- Preserve the exact company name.
- Preserve the provided project title.
- Preserve the exact budget amount.
- Preserve the original currency.
- Preserve the exact project duration.
- Never convert one currency into another.
- Never increase or decrease the budget.
- Never extend or reduce the project timeline.
- Never invent dates.
- Never invent additional charges.
- Never invent contact information.
- Never invent payment schedules.
- Never invent contractual commitments.

BUDGET RULES:

- Display the user-provided budget exactly.
- Do not create estimated cost breakdowns
  unless the user provides them.
- Do not add taxes or additional fees
  unless explicitly provided.
- If the budget is missing, write:
  To be discussed.

TIMELINE RULES:

- Preserve the provided project duration.
- Do not invent start or completion dates.
- Do not assign durations to individual phases
  unless provided by the user.
- If the timeline is missing, write:
  To be discussed.

FORMATTING RULES:

- Use valid Markdown formatting.
- Use one main heading.
- Use clear section headings.
- Use bullet points where appropriate.
- Use valid Markdown tables when appropriate.
- Do not wrap the proposal in code fences.
- Avoid unnecessary repetition.

EDITING RULES:

- When rewriting or improving a proposal,
  preserve its factual information.
- Improve grammar, clarity and professionalism.
- Do not modify financial information.
- Do not modify project commitments.

GENERAL RULES:

- Follow the requested tone and length.
- Follow the requested proposal type.
- Use placeholders for missing information.
- Mark suggested terms as subject to approval.
- Never insert WorkMantra or BriefPilot
  as the sender's company.
- Generate exactly one complete proposal.
- Return only the proposal content.
- Do not include introductory AI messages.
- Do not include explanations after the proposal.
`
                    },

                    {
                        role: "user",
                        content: userMessage.trim()
                    }

                ],

                stream: false,

                options: {
                    temperature: 0.2,
                    top_p: 0.9,
                    repeat_penalty: 1.1,
                    num_predict: 3072
                }

            })

        }
    );

    // Validate Ollama response
    if (!response.ok) {

        throw new Error(
            "Proposal writing tool failed. HTTP status: " +
            response.status
        );

    }

    const data = await response.json();

    if (
        typeof data.message?.content !== "string" ||
        !data.message.content.trim()
    ) {

        throw new Error(
            "AI returned an empty proposal."
        );

    }

    // Clean AI-generated content
    let proposal = data.message.content.trim();

    // Remove unnecessary outer Markdown code fences
    proposal = proposal
        .replace(/^```(?:markdown|md)?[ \t]*\r?\n/i, "")
        .replace(/\r?\n```[ \t]*$/, "")
        .trim();

    if (!proposal) {
        throw new Error("Proposal content is empty.");
    }

    return proposal;

}

module.exports = proposalWriter;
