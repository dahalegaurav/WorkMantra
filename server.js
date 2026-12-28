

const express = require("express");
const runAgent = require("./agent/agent");
const emailWriter = require("./tools/emailWriter");
const proposalWriter = require("./tools/proposalWriter");
const proposalContentWriter = require("./tools/proposalContentWriter");
const proposalEditor = require("./tools/proposalEditor");
const { generateResume } = require("./tools/resumeWriter");

const {
    validateProposalInput,
    buildControlledProposal
} = require("./tools/proposalValidator");

const generateProposalPDF = require("./tools/proposalPDF");
const app = express();
const PORT = 3000;

app.use(express.json());

app.get("/", (req, res) => {
    res.redirect("/login.html");
});

// Serve frontend files
app.use(express.static("public"));

// ========================================
// PROPOSAL PREVIEW LIBRARIES
// ========================================

// Marked - Markdown to HTML conversion
app.use(
    "/vendor/marked",
    express.static(
        __dirname + "/node_modules/marked/lib"
    )
);

// DOMPurify - HTML sanitization
app.use(
    "/vendor/dompurify",
    express.static(
        __dirname + "/node_modules/dompurify/dist"
    )
);



/* ========================================
   MODULE 4 - RESUME STUDIO API
   ======================================== */


// ========================================
// GENERATE RESUME
// POST /api/resume/generate
// ========================================

app.post("/api/resume/generate", async (req, res) => {

    try {

        // Prevent caching of personal resume information.

        res.set("Cache-Control", "no-store");


        // Generate structured resume content.

        const result = await generateResume(req.body);


        // Handle validation or generation errors.

        if (!result.success) {

            const statusCode =
                result.errorCode === "VALIDATION_ERROR"
                    ? 400
                    : 500;

            return res
                .status(statusCode)
                .json(result);

        }


        // Return successful resume response.

        return res.status(200).json(result);


    } catch (error) {

        console.error(
            "Resume Generation API Error:",
            error.message
        );

        return res.status(500).json({

            success: false,

            selectedTool: "resume_writer",

            errorCode: "INTERNAL_SERVER_ERROR",

            message:
                "Unable to generate resume. Please try again."

        });

    }

});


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



// ========================================
// MODULE 3 - PROPOSAL PDF EXPORT API
// ========================================

app.post("/api/proposal/download", async (req, res) => {

    try {

        const { title, proposal } = req.body;

        // Validate Proposal

        if (
            typeof proposal !== "string" ||
            !proposal.trim()
        ) {

            return res.status(400).json({

                success: false,

                message: "No proposal available to download."

            });

        }

        const projectTitle =
            typeof title === "string" && title.trim()
                ? title.trim()
                : "Business Proposal";

        // Generate PDF

        const pdfBuffer = await generateProposalPDF(
            projectTitle,
            proposal
        );

        // Create Safe Filename

        const filename =
            (
                projectTitle
                    .replace(/[^a-zA-Z0-9_-]/g, "_")
                    .slice(0, 100) || "Proposal"
            ) + ".pdf";

        // Set Download Headers

        res.setHeader(
            "Content-Type",
            "application/pdf"
        );

        res.setHeader(
            "Content-Disposition",
            `attachment; filename="${filename}"`
        );

        // Send PDF

        res.send(pdfBuffer);

    } catch (error) {

        console.error(
            "Proposal PDF Error:",
            error
        );

        res.status(500).json({

            success: false,

            message: "Unable to generate proposal PDF."

        });

    }

});



// ========================================
// MODULE 3 - PROPOSAL EDITING API
// ========================================


// ========================================
// MODULE 3 - PROTECTED PROPOSAL EDITING API
// ========================================

app.post("/api/proposal/edit", async (req, res) => {

    try {

        const {
            proposal,
            action,
            tone,
            length
        } = req.body || {};

        // Validate proposal content

        if (
            typeof proposal !== "string" ||
            !proposal.trim()
        ) {

            return res.status(400).json({

                success: false,

                message: "Please provide a proposal."

            });

        }

        // Validate editing action

        if (!["rewrite", "improve"].includes(action)) {

            return res.status(400).json({

                success: false,

                message: "Invalid proposal action."

            });

        }

        console.log(
            "Protected Proposal Editing:",
            action
        );

        // Execute protected AI editing engine

        const result = await proposalEditor(

            proposal,

            action,

            tone || "Professional",

            length || "Medium"

        );

        // Validate final response

        if (
            typeof result !== "string" ||
            !result.trim()
        ) {

            throw new Error(
                "AI returned an empty proposal."
            );

        }

        // Return updated proposal

        res.json({

            success: true,

            selectedTool: "proposal_writer",

            aiResponse: result

        });

    } catch (error) {

        console.error(
            "Protected Proposal Editing Error:",
            error
        );

        res.status(500).json({

            success: false,

            message:
                "Unable to edit proposal. Ensure the standard proposal headings are present and try again."

        });

    }

});

// app.post("/api/proposal/edit", async (req, res) => {

//     try {

//         const {
//             proposal,
//             action,
//             tone,
//             length
//         } = req.body;

//         // Validate Proposal Content

//         if (
//             typeof proposal !== "string" ||
//             !proposal.trim()
//         ) {

//             return res.status(400).json({

//                 success: false,

//                 message: "Please provide a proposal."

//             });

//         }

//         // Supported AI Actions

//         const actions = {

//             rewrite: `
// Rewrite the complete proposal using fresh,
// professional and persuasive wording.
// Preserve the original meaning and structure.
// `,

//             improve: `
// Improve the proposal's grammar, clarity,
// readability, structure and professionalism.
// Make the existing content more compelling.
// `

//         };

//         // Validate Action

//         if (!Object.hasOwn(actions, action)) {

//             return res.status(400).json({

//                 success: false,

//                 message: "Invalid proposal action."

//             });

//         }

//         // Prepare AI Prompt

//         const prompt = `

// ${actions[action]}

// Requested Tone: ${tone || "Professional"}

// Requested Length: ${length || "Medium"}

// Original Proposal:

// ${proposal}

// STRICT REQUIREMENTS:

// - Preserve the original proposal meaning.
// - Preserve all client and company names.
// - Preserve the original budget and pricing.
// - Preserve the original project timeline.
// - Preserve the agreed scope and deliverables.
// - Do not invent new business information.
// - Do not introduce new contractual commitments.
// - Maintain professional section headings.
// - Return only the updated proposal.
// - Do not include introductory AI messages.
// - Do not provide explanations.

// `;

//         // Execute AI Tool

//         const result = await proposalWriter(prompt);

//         // Return Updated Proposal

//         res.json({

//             success: true,

//             selectedTool: "proposal_writer",

//             aiResponse: result

//         });

//     } catch (error) {

//         console.error(
//             "Proposal Editing Error:",
//             error
//         );

//         res.status(500).json({

//             success: false,

//             message: "Unable to edit proposal."

//         });

//     }

// });


// ========================================
// MODULE 3 - PROPOSAL GENERATION API
// ========================================


// ========================================
// MODULE 3 - HYBRID PROPOSAL GENERATION API
// ========================================

app.post("/api/proposal/generate", async (req, res) => {

    try {

        // Step 1: Validate user input

        const validation = validateProposalInput(
            req.body || {}
        );

        if (!validation.valid) {

            return res.status(400).json({

                success: false,

                message: validation.errors.join(" "),

                errors: validation.errors

            });

        }

        // Step 2: Collect validated proposal data

        const proposalData = validation.data;

        console.log(
            "Generating controlled proposal:",
            proposalData.title
        );

        // Step 3: Generate AI narrative sections

        const sections = await proposalContentWriter(
            proposalData
        );

        // Step 4: Build backend-controlled proposal

        const result = buildControlledProposal(
            proposalData,
            sections
        );

        // Step 5: Validate final output

        if (
            typeof result !== "string" ||
            !result.trim()
        ) {

            throw new Error(
                "Unable to build proposal content."
            );

        }

        // Step 6: Return successful response

        res.json({

            success: true,

            selectedTool: "proposal_writer",

            aiResponse: result

        });

    } catch (error) {

        console.error(
            "Hybrid Proposal Generation Error:",
            error
        );

        res.status(500).json({

            success: false,

            message:
                "Unable to generate proposal. Please try again."

        });

    }

});

// app.post("/api/proposal/generate", async (req, res) => {

//     try {

//         const {
//             type,
//             title,
//             client,
//             company,
//             description,
//             scope,
//             budget,
//             timeline,
//             tone,
//             length
//         } = req.body;

//         // Validate required fields

//         if (
//             typeof description !== "string" ||
//             !description.trim()
//         ) {

//             return res.status(400).json({

//                 success: false,

//                 message:
//                     "Please provide a project description."

//             });

//         }

//         // Prepare AI prompt

//         const prompt = `

// Create a complete professional business proposal
// using the following information.

// Proposal Type: ${type || "Business Proposal"}

// Project Title: ${title || "Generate suitable title"}

// Client Name: ${client || "[Client Name]"}

// Company Name: ${company || "[Company Name]"}

// Project Description: ${description}

// Scope of Work: ${scope || "Not specified"}

// Estimated Budget: ${budget || "To be discussed"}

// Project Timeline: ${timeline || "To be discussed"}

// Tone: ${tone || "Professional"}

// Length: ${length || "Medium"}

// Requirements:

// - Follow the required proposal structure.
// - Include clear and professional headings.
// - Preserve the provided budget and timeline.
// - Do not invent missing business information.
// - Use placeholders wherever necessary.
// - Do not create unapproved contractual commitments.
// - Return only the complete proposal.

// `;

//         // Execute AI Proposal Writer

//         const result = await proposalWriter(prompt);

//         // Return successful response

//         res.json({

//             success: true,

//             selectedTool: "proposal_writer",

//             aiResponse: result

//         });

//     } catch (error) {

//         console.error(
//             "Proposal Studio Error:",
//             error
//         );

//         res.status(500).json({

//             success: false,

//             message: "Unable to generate proposal."

//         });

//     }

// });


// ========================================
// MODULE 2 - EMAIL EDITING API
// ========================================

app.post("/api/email/edit", async (req, res) => {

    try {

        const { email, action, tone, length } = req.body;

        if (typeof email !== "string" || !email.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide an email."
            });
        }

        const actions = {
            rewrite: "Rewrite the email using fresh and professional wording.",
            improve: "Improve grammar, clarity, readability and professionalism."
        };

        if (!Object.hasOwn(actions, action)) {
            return res.status(400).json({
                success: false,
                message: "Invalid email action."
            });
        }

        const prompt = `
${actions[action]}

Tone: ${tone || "Professional"}
Length: ${length || "Short"}

Original Email:
${email}

Requirements:
- Preserve the original meaning.
- Do not invent new information.
- Return only the updated email.
- Include a suitable subject line.
- Do not add explanations.
`;

        const result = await emailWriter(prompt);

        res.json({
            success: true,
            selectedTool: "email_writer",
            aiResponse: result
        });

    } catch (error) {

        console.error("Email Editing Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to edit email."
        });

    }

});


// ========================================
// MODULE 2 - EMAIL STUDIO API
// ========================================

app.post("/api/email/generate", async (req, res) => {

    try {

        const {
            purpose,
            recipient,
            subject,
            instructions,
            tone,
            length
        } = req.body;

        if (
            typeof instructions !== "string" ||
            !instructions.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide email instructions."
            });
        }

        const prompt = `
Write one professional email using the following details.

Email Purpose: ${purpose || "Professional Email"}
Recipient: ${recipient || "Not specified"}
Subject: ${subject || "Generate a suitable subject"}
Instructions: ${instructions}
Tone: ${tone || "Professional"}
Length: ${length || "Short"}

Requirements:
- Return only the email subject and body.
- Follow the requested tone and length.
- Use correct grammar.
- Do not invent names, dates or facts.
- Use placeholders when necessary.
- Do not provide multiple email options.
- Do not add explanations.
`;

        const result = await emailWriter(prompt);

        res.json({
            success: true,
            selectedTool: "email_writer",
            aiResponse: result
        });

    } catch (error) {

        console.error("Email Studio Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to generate email."
        });

    }

});

app.listen(PORT, () => {
    console.log(`BriefPilot AI running at http://localhost:${PORT}`);
});
