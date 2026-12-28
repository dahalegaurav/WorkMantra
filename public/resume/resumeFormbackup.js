let isGenerating = false;

let generatedResume = null;


/* ========================================
   RESUME GENERATION API
   ======================================== */

async function requestResumeGeneration(data) {

    const response = await fetch(
        "/api/resume/generate",
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            signal: AbortSignal.timeout(150000),

            body: JSON.stringify(data)
        }
    );

    let result;

    try {

        result = await response.json();

    } catch {

        throw new Error(
            "Server returned an invalid response."
        );

    }

    if (!response.ok || !result.success) {

        const validationMessage =
            Array.isArray(result.errors)
                ? result.errors.map(item =>
                    `${item.field}: ${item.message}`
                ).join("\n")
                : "";

        throw new Error(

            validationMessage ||
            result.message ||
            "Unable to generate resume."

        );

    }

    if (
        !result.data ||
        !result.originalData ||
        !result.metadata ||
        !Array.isArray(result.changes) ||
        result.data.templateId !== data.templateId ||
        result.originalData.templateId !== data.templateId
    ) {

        throw new Error(
            "Invalid resume generation response."
        );

    }

    return result;

}


/* ========================================
   RESUME GENERATION LOADING STATE
   ======================================== */

function setGeneratingState(loading) {

    isGenerating = loading;

    const button = $("rfGenerateResume");

    const form = $("resumeDetailsForm");

    button.classList.toggle(
        "rf-generating",
        loading
    );

    button.setAttribute(
        "aria-busy",
        String(loading)
    );

    button.textContent = loading
        ? "Generating Resume..."
        : "Generate Resume";

    // Prevent editing while generation is running.

    form.inert = loading;

    $("rfChangeTemplate").disabled = loading;

    $("backToResumeTemplates").disabled = loading;

    if (loading) {

        button.disabled = true;

    } else {

        updateCompletion();

    }

}



/* ========================================
   DISPLAY GENERATED RESUME PREVIEW
   ======================================== */

function renderGeneratedResume(data) {

    const preview = $("rfSelectedTemplatePreview");

    const template =
        window.ResumeTemplateRegistry.getById(
            data.templateId
        );

    if (!template) {

        throw new Error(
            "Selected resume template is unavailable."
        );

    }

    $("rfSelectedTemplateName").textContent =
        template.name;

    const frame = document.createElement("div");

    frame.style.position = "relative";

    frame.style.overflow = "hidden";

    frame.style.flexShrink = "0";

    frame.innerHTML =
        window.ResumeRenderer.render(
            data.templateId,
            data
        );

    const resume =
        frame.querySelector(".rs-document");

    if (!resume) {

        throw new Error(
            "Unable to render generated resume."
        );

    }

    resume.style.position = "absolute";

    resume.style.top = "0";

    resume.style.left = "0";

    resume.style.transformOrigin = "top left";

    preview.replaceChildren(frame);

    requestAnimationFrame(resizePreview);

}
