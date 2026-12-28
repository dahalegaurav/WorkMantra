
/* ========================================
   WORKMANTRA - RESUME PREVIEW CONTROLLER
   ======================================== */

(function () {

    "use strict";


    // ========================================
    // PREVIEW STATE
    // ========================================

    let initialized = false;

    let elements = {};

    let previewObserver = null;

    const previewState = {

        generatedResume: null,

        currentData: null,

        zoom: 1,

        fitMode: true

    };

    const MIN_ZOOM = 0.25;

    const MAX_ZOOM = 2;

    const ZOOM_STEP = 0.10;


    // ========================================
    // CACHE HTML ELEMENTS
    // ========================================

    function cacheElements() {

        const $ = id => document.getElementById(id);

        elements = {

            studio: $("resumeStudio"),

            gallery: $("resumeTemplateGallery"),

            form: $("resumeInformationForm"),

            preview: $("resumeFinalPreview"),

            viewport: $("rpDocumentViewport"),

            frame: $("rpDocumentFrame"),

            templateName: $("rpTemplateName"),

            selectedDesign: $("rpSelectedDesign"),

            zoomValue: $("rpZoomValue"),

            zoomIn: $("rpZoomIn"),

            zoomOut: $("rpZoomOut"),

            fitWidth: $("rpFitWidth"),

            backToForm: $("rpBackToForm"),

            editInformation: $("rpEditInformation"),

            changeTemplate: $("rpChangeTemplate"),

            generationStatus: $("rpGenerationStatus"),

            aiStatus: $("rpAIStatus"),

            suggestionCount: $("rpSuggestionCount"),

            reviewSuggestions: $("rpReviewSuggestions"),

            downloadPDF: $("rpDownloadPDF")

        };

    }


    // ========================================
    // UPDATE PROGRESS STEPS
    // ========================================

    function updateProgress(step) {

        elements.studio
            .querySelectorAll(".resume-step")
            .forEach((element, index) => {

                const stepNumber = index + 1;

                element.classList.toggle(
                    "active",
                    stepNumber === step
                );

                element.classList.toggle(
                    "completed",
                    stepNumber < step
                );

                if (stepNumber === step) {

                    element.setAttribute(
                        "aria-current",
                        "step"
                    );

                } else {

                    element.removeAttribute(
                        "aria-current"
                    );

                }

            });

    }


    // ========================================
    // RESET SCROLL POSITION
    // ========================================

    function resetScroll() {

        elements.studio.scrollTo({

            top: 0,

            left: 0,

            behavior: "instant"

        });

    }


    // ========================================
    // RENDER RESUME DOCUMENT
    // ========================================

    function renderDocument() {

        const data = previewState.currentData;

        if (!data) return;

        elements.frame.innerHTML =
            window.ResumeRenderer.render(
                data.templateId,
                data
            );

        if (!elements.frame.querySelector(".rs-document")) {

            throw new Error(
                "Resume document could not be rendered."
            );

        }

        requestAnimationFrame(() => {

            if (previewState.fitMode) {

                fitToWidth();

            } else {

                applyZoom();

            }

        });

    }


    // ========================================
    // APPLY DOCUMENT ZOOM
    // ========================================

    function applyZoom() {

        if (elements.preview.hidden) return;

        const resume =
            elements.frame.querySelector(".rs-document");

        if (!resume) return;

        const width = resume.offsetWidth;

        const height = resume.offsetHeight;

        if (!width || !height) return;

        const scale = previewState.zoom;

        resume.style.transform =
            `scale(${scale})`;

        elements.frame.style.width =
            `${width * scale}px`;

        elements.frame.style.height =
            `${height * scale}px`;

        elements.zoomValue.textContent =
            `${Math.round(scale * 100)}%`;

        elements.zoomOut.disabled =
            scale <= MIN_ZOOM + 0.001;

        elements.zoomIn.disabled =
            scale >= MAX_ZOOM - 0.001;

        elements.fitWidth.setAttribute(
            "aria-pressed",
            String(previewState.fitMode)
        );

    }


    // ========================================
    // SET ZOOM LEVEL
    // ========================================

    function setZoom(value) {

        if (!Number.isFinite(value)) return;

        previewState.fitMode = false;

        previewState.zoom = Math.max(

            MIN_ZOOM,

            Math.min(MAX_ZOOM, value)

        );

        applyZoom();

    }


    // ========================================
    // ZOOM IN
    // ========================================

    function zoomIn() {

        setZoom(
            previewState.zoom + ZOOM_STEP
        );

    }


    // ========================================
    // ZOOM OUT
    // ========================================

    function zoomOut() {

        setZoom(
            previewState.zoom - ZOOM_STEP
        );

    }


    // ========================================
    // FIT DOCUMENT TO AVAILABLE WIDTH
    // ========================================

    function fitToWidth() {

        if (elements.preview.hidden) return;

        const resume =
            elements.frame.querySelector(".rs-document");

        if (!resume) return;

        const viewport = elements.viewport;

        const style = getComputedStyle(viewport);

        const padding =

            parseFloat(style.paddingLeft) +

            parseFloat(style.paddingRight);

        const availableWidth =
            viewport.clientWidth - padding;

        const documentWidth = resume.offsetWidth;

        if (
            availableWidth <= 0 ||
            documentWidth <= 0
        ) {

            return;

        }

        const scale = Math.min(

            availableWidth / documentWidth,

            1

        );

        if (!Number.isFinite(scale) || scale <= 0) {

            return;

        }

        previewState.fitMode = true;

        previewState.zoom = scale;

        applyZoom();

    }


    // ========================================
    // UPDATE GENERATION STATUS
    // ========================================

    function updateGenerationStatus() {

        const result =
            previewState.generatedResume;

        if (!result) return;

        const metadata = result.metadata || {};

        const changes = Array.isArray(result.changes)

            ? result.changes

            : [];

        elements.generationStatus.classList.remove(

            "rp-warning",

            "rp-error"

        );

        if (result.warning) {

            elements.generationStatus.textContent =
                result.warning;

            elements.generationStatus.classList.add(
                "rp-warning"
            );

        } else if (metadata.requiresReview) {

            elements.generationStatus.textContent =
                "Resume prepared successfully. AI suggestions are ready for review.";

        } else {

            elements.generationStatus.textContent =
                "Your resume is ready for review.";

        }

        elements.aiStatus.textContent =

            metadata.aiEnhanced

                ? "Suggestions Ready"

                : "Original Content";

        elements.suggestionCount.textContent =

            changes.length > 0

                ? `${changes.length} AI suggestions available for review.`

                : "No AI suggestions available.";

        // Reserved for Step 14.13.

        elements.reviewSuggestions.disabled = true;

        // Reserved for Step 14.14.

        elements.downloadPDF.disabled = true;

    }


    // ========================================
    // UPDATE TEMPLATE INFORMATION
    // ========================================

    function updateTemplateInformation() {

        const data = previewState.currentData;

        if (!data) return;

        const template =
            window.ResumeTemplateRegistry.getById(
                data.templateId
            );

        if (!template) return;

        elements.templateName.textContent =
            template.name;

        elements.selectedDesign.textContent =
            template.name;

    }


    // ========================================
    // OPEN FINAL RESUME PREVIEW
    // ========================================

    function open(result) {

        if (!initialize()) {

            return false;

        }

        if (
            !result ||
            !result.success ||
            !result.originalData
        ) {

            console.error(
                "Invalid resume preview data."
            );

            return false;

        }

        const template =
            window.ResumeTemplateRegistry.getById(
                result.originalData.templateId
            );

        if (!template) {

            console.error(
                "Invalid resume template."
            );

            return false;

        }

        previewState.generatedResume =
            structuredClone(result);

        // Preserve original content until AI review.

        previewState.currentData =
            structuredClone(result.originalData);

        previewState.zoom = 1;

        previewState.fitMode = true;

        // Render before switching the workspace.

        renderDocument();

        updateTemplateInformation();

        updateGenerationStatus();

        elements.gallery.hidden = true;

        elements.form.hidden = true;

        elements.preview.hidden = false;

        updateProgress(3);

        requestAnimationFrame(() => {

            resetScroll();

            elements.viewport.scrollTop = 0;

            elements.viewport.scrollLeft = 0;

            fitToWidth();

            elements.backToForm.focus({
                preventScroll: true
            });

        });

        console.log(
            "WorkMantra Resume Preview opened."
        );

        return true;

    }


    // ========================================
    // EDIT RESUME INFORMATION
    // ========================================

    function editInformation() {

        elements.preview.hidden = true;

        elements.gallery.hidden = true;

        elements.form.hidden = false;

        updateProgress(2);

        requestAnimationFrame(() => {

            resetScroll();

            document.getElementById("rfFullName")
                ?.focus({
                    preventScroll: true
                });

        });

    }


    // ========================================
    // CHANGE RESUME TEMPLATE
    // ========================================

    function changeTemplate() {

        elements.preview.hidden = true;

        window.ResumeStudio.backToTemplates();

    }


    // ========================================
    // HANDLE VIEWPORT RESIZE
    // ========================================

    function handleResize() {

        if (elements.preview.hidden) return;

        if (previewState.fitMode) {

            fitToWidth();

        } else {

            applyZoom();

        }

    }


    // ========================================
    // REGISTER EVENT LISTENERS
    // ========================================

    function bindEvents() {

        elements.zoomIn.addEventListener(
            "click",
            zoomIn
        );

        elements.zoomOut.addEventListener(
            "click",
            zoomOut
        );

        elements.fitWidth.addEventListener(
            "click",
            fitToWidth
        );

        elements.backToForm.addEventListener(
            "click",
            editInformation
        );

        elements.editInformation.addEventListener(
            "click",
            editInformation
        );

        elements.changeTemplate.addEventListener(
            "click",
            changeTemplate
        );

        window.addEventListener(
            "resize",
            handleResize
        );

        if (typeof ResizeObserver !== "undefined") {

            previewObserver = new ResizeObserver(() => {

                requestAnimationFrame(handleResize);

            });

            previewObserver.observe(
                elements.viewport
            );

        }

    }


    // ========================================
    // INITIALIZE PREVIEW CONTROLLER
    // ========================================

    function initialize() {

        if (initialized) return true;

        if (
            !window.ResumeRenderer ||
            !window.ResumeTemplateRegistry
        ) {

            console.error(
                "Resume Preview dependencies not loaded."
            );

            return false;

        }

        cacheElements();

        const missingElements =
            Object.entries(elements)

                .filter(([, element]) => !element)

                .map(([name]) => name);

        if (missingElements.length > 0) {

            console.error(

                "Resume Preview missing HTML elements:",

                missingElements

            );

            return false;

        }

        bindEvents();

        initialized = true;

        console.log(
            "WorkMantra Resume Preview initialized."
        );

        return true;

    }


    // ========================================
    // PUBLIC PREVIEW API
    // ========================================

    window.ResumePreview = {

        initialize,

        open,

        editInformation,

        changeTemplate,

        fitToWidth,

        setZoom,

        getData: () =>
            structuredClone(previewState.currentData),

        getGeneratedResume: () =>
            structuredClone(previewState.generatedResume),

        getState: () => ({

            zoom: previewState.zoom,

            fitMode: previewState.fitMode,

            templateId:
                previewState.currentData?.templateId || null

        })

    };

})();
