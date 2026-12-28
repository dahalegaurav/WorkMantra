
/* ========================================
   WORKMANTRA - RESUME WRITER CONTROLLER
   MODULE 4 - RESUME STUDIO
   ======================================== */

"use strict";


// ========================================
// 01. IMPORT RESUME MODULES
// ========================================

const {
    validateResume
} = require("./resumeValidator");

const {
    generateResumeContent
} = require("./resumeContentWriter");


// ========================================
// 02. IDENTIFY AI CONTENT CHANGES
// ========================================

function getContentChanges(original, enhanced) {

    const changes = [];

    function compare(field, before, after) {

        if (before !== after) {

            changes.push({
                field,
                original: before,
                suggested: after
            });

        }

    }

    // Professional summary

    compare(
        "summary",
        original.summary,
        enhanced.summary
    );

    // Work experience descriptions

    original.experience.forEach((item, index) => {

        compare(
            `experience[${index}].description`,
            item.description,
            enhanced.experience[index].description
        );

    });

    // Project descriptions

    original.projects.forEach((item, index) => {

        compare(
            `projects[${index}].description`,
            item.description,
            enhanced.projects[index].description
        );

    });

    return changes;

}


// ========================================
// 03. MAIN RESUME GENERATION CONTROLLER
// ========================================

async function generateResume(input) {

    try {

        // --------------------------------
        // STEP 1: VALIDATE INPUT
        // --------------------------------

        const validation = validateResume(input);

        if (!validation.success) {

            return {

                success: false,

                selectedTool: "resume_writer",

                errorCode: "VALIDATION_ERROR",

                message:
                    "Please correct the resume information.",

                errors: validation.errors

            };

        }


        // --------------------------------
        // STEP 2: PRESERVE ORIGINAL DATA
        // --------------------------------

        const originalData = structuredClone(
            validation.data
        );


        // --------------------------------
        // STEP 3: GENERATE AI CONTENT
        // --------------------------------

        const aiResult = await generateResumeContent(
            structuredClone(originalData)
        );

        if (!aiResult.success) {

            throw new Error(
                "Resume content generation failed."
            );

        }


        // --------------------------------
        // STEP 4: PROTECT FACTUAL INFORMATION
        // --------------------------------

        const enhancedData = structuredClone(
            originalData
        );

        if (aiResult.aiEnhanced) {

            enhancedData.summary =
                aiResult.data.summary;

            enhancedData.experience =
                originalData.experience.map(
                    (item, index) => ({

                        ...item,

                        description:
                            aiResult.data.experience[index]
                                .description

                    })
                );

            enhancedData.projects =
                originalData.projects.map(
                    (item, index) => ({

                        ...item,

                        description:
                            aiResult.data.projects[index]
                                .description

                    })
                );

        }


        // --------------------------------
        // STEP 5: VALIDATE GENERATED DATA
        // --------------------------------

        const finalValidation =
            validateResume(enhancedData);

        const finalData = finalValidation.success
            ? finalValidation.data
            : structuredClone(originalData);


        // --------------------------------
        // STEP 6: TRACK AI CHANGES
        // --------------------------------

        const changes = getContentChanges(
            originalData,
            finalData
        );

        const aiEnhanced = Boolean(
            aiResult.aiEnhanced &&
            finalValidation.success &&
            changes.length > 0
        );


        // --------------------------------
        // STEP 7: GENERATION METADATA
        // --------------------------------

        const metadata = {

            templateId: originalData.templateId,

            aiEnhanced,

            model: aiResult.model || null,

            requiresReview: changes.length > 0,

            changedFields: changes.length,

            generatedAt: new Date().toISOString()

        };


        // --------------------------------
        // STEP 8: RETURN FINAL RESPONSE
        // --------------------------------

        return {

            success: true,

            selectedTool: "resume_writer",

            message: aiEnhanced
                ? "Resume suggestions generated successfully."
                : "Resume prepared using original information.",

            originalData,

            data: finalData,

            changes,

            metadata,

            warning: !finalValidation.success
                ? "AI content failed validation. Original information preserved."
                : aiResult.warning || null

        };

    } catch (error) {

        console.error(
            "Resume Writer Error:",
            error.message
        );

        return {

            success: false,

            selectedTool: "resume_writer",

            errorCode: "GENERATION_ERROR",

            message:
                "Unable to generate resume. Please try again."

        };

    }

}


// ========================================
// 04. EXPORT RESUME CONTROLLER
// ========================================

module.exports = {

    generateResume

};
