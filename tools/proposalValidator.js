const {
    calculateProjectPricing
} = require("./proposalPricing");
// ========================================
// WORKMANTRA PROPOSAL VALIDATION ENGINE
// ========================================

// Normalize text fields
function normalizeText(value, fallback = "") {

    if (typeof value !== "string") {
        return fallback;
    }

    return value.trim() || fallback;
}


// ========================================
// VALIDATE PROPOSAL INPUT
// ========================================

function validateProposalInput(data = {}) {

    const errors = [];

    const proposal = {

        type: normalizeText(
            data.type,
            "Business Proposal"
        ),

        title: normalizeText(
            data.title,
            "Business Proposal"
        ),

        client: normalizeText(
            data.client,
            "[Client Name]"
        ),

        company: normalizeText(
            data.company,
            "[Company Name]"
        ),

        description: normalizeText(
            data.description
        ),

        scope: normalizeText(
            data.scope,
            "To be discussed"
        ),

        budget: normalizeText(
            data.budget,
            "To be discussed"
        ),

        timeline: normalizeText(
            data.timeline,
            "To be discussed"
        ),

        tone: normalizeText(
            data.tone,
            "Professional"
        ),

        length: normalizeText(
            data.length,
            "Medium"
        )

    };

    // Required field validation

    if (!proposal.description) {

        errors.push(
            "Project description is required."
        );

    }

    // Validate field lengths

    const limits = {

        type: 100,
        title: 200,
        client: 200,
        company: 200,
        description: 10000,
        scope: 10000,
        budget: 200,
        timeline: 200,
        tone: 50,
        length: 50

    };

    for (const [field, limit] of Object.entries(limits)) {

        if (proposal[field].length > limit) {

            errors.push(
                `${field} must not exceed ${limit} characters.`
            );

        }

    }

    return {

        valid: errors.length === 0,

        errors: errors,

        data: proposal

    };

}


// ========================================
// PROTECT MARKDOWN TEXT
// ========================================

function escapeMarkdown(value) {

    return String(value ?? "")

        .replace(/\r?\n/g, " ")

        .replace(/[\\`*_{}\[\]()#|<>]/g, "\\$&")

        .trim();

}

function buildControlledDeliverables(scope) {

    const normalizedScope = normalizeText(scope);

    if (
        !normalizedScope ||
        normalizedScope === "To be discussed"
    ) {

        return "Project deliverables are to be discussed and approved.";

    }

    // Preserve the original scope wording.
    // Do not invent additional services.

    const items = normalizedScope

        .split(/[,;\r\n]+/)

        .map(item => item.trim())

        .filter(Boolean);

    if (!items.length) {

        return "Project deliverables are to be discussed and approved.";

    }

    return items

        .map(item => "- " + escapeMarkdown(item))

        .join("\n");

}


// ========================================
// BUILD CONTROLLED PRICING TABLE
// ========================================

function buildPricingTable(scope, budget) {

    const pricing = calculateProjectPricing(
        scope,
        budget
    );

    // Fallback when detailed pricing is unavailable

    if (!pricing.success) {

        return [
            "| Description | Amount |",
            "| --- | --- |",
            `| Total Project Budget | ${escapeMarkdown(budget)} |`,
            "",
            "Detailed pricing is subject to further discussion."
        ].join("\n");

    }

    // Generate individual pricing rows

    const rows = pricing.items.map(item => {

        return `| ${escapeMarkdown(item.service)} | ${item.percentage}% | ${item.formattedAmount} |`;

    });

    // Generate complete pricing table

    return [

        "| Service Description | Allocation | Estimated Cost |",

        "| --- | ---: | ---: |",

        ...rows,

        `| **Total Project Budget** | **100%** | **${pricing.totalBudget}** |`,

        "",

        "The above pricing is an estimated allocation of the total project budget and is subject to client approval.",

        "",

        "Taxes and additional charges are not separately calculated."

    ].join("\n");

}


// ========================================
// BUILD CONTROLLED PROPOSAL
// ========================================

function buildControlledProposal(data, sections = {}) {

    const title = escapeMarkdown(data.title);
    const client = escapeMarkdown(data.client);
    const company = escapeMarkdown(data.company);
    const type = escapeMarkdown(data.type);
    const timeline = escapeMarkdown(data.timeline);
    const scope = escapeMarkdown(data.scope);

    const executiveSummary = normalizeText(
        sections.executiveSummary,
        escapeMarkdown(data.description)
    );

    const objectives = normalizeText(
        sections.objectives,
        "Project objectives will be finalized with the client."
    );


// ========================================
// CONTROLLED PROJECT DELIVERABLES
// ========================================

 const deliverables = buildControlledDeliverables(
    data.scope
);


const pricingTable = buildPricingTable(
    data.scope,
    data.budget
);
    const conclusion = normalizeText(
        sections.conclusion,
        "The proposal is submitted for review and discussion."
    );

    return `# ${title}

**Proposal Type:** ${type}

**Prepared For:** ${client}

**Prepared By:** ${company}

---

## Executive Summary

${executiveSummary}

## Project Objectives

${objectives}

## Scope of Work

${scope}

## Project Deliverables

${deliverables}

## Project Timeline

| Description | Duration |
| --- | --- |
| Total Project Duration | ${timeline} |

Detailed project milestones are subject to mutual approval.

## Budget and Pricing

${pricingTable}

Any additional costs must be discussed and approved separately.

## Terms and Conditions

- Payment terms are subject to mutual agreement.
- Project milestones are subject to approval.
- Intellectual property terms are to be discussed.
- Final contractual terms require mutual agreement.

## Conclusion

${conclusion}
`.trim();

}


// ========================================
// EXPORT VALIDATION FUNCTIONS
// ========================================

module.exports = {

    validateProposalInput,

    buildControlledProposal

};
