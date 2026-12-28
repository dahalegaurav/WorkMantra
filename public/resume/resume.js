
// ========================================
// WORKMANTRA RESUME STUDIO CONTROLLER
// ========================================

(function () {

    "use strict";

    // ========================================
    // CENTRAL RESUME STATE
    // ========================================

    const resumeState = {

        selectedTemplate: null,

        previewTemplate: null,

        activeCategory: "All",

        currentStep: 1,

        personalInfo: {},

        summary: "",

        experience: [],

        education: [],

        skills: [],

        projects: [],

        certifications: [],

        achievements: []

    };

    let elements = {};

    let initialized = false;


    // ========================================
    // SAMPLE RESUME DATA
    // ========================================

    const sampleResume = {

        name: "Alex Sharma",

        role: "Software Developer",

        email: "alex@example.com",

        location: "Mumbai, India",

        summary:
            "Software developer with practical knowledge of web application development and modern technologies.",

        skills: [
            "JavaScript",
            "Node.js",
            "HTML & CSS",
            "SQL",
            "Git"
        ],

        experience: {
            role: "Junior Developer",
            company: "Example Technologies",
            duration: "2024 - Present",
            description:
                "Developed responsive web applications and supported API integration."
        },

        education: {
            degree: "Bachelor of Computer Science",
            institution: "Example University",
            duration: "2021 - 2024"
        },

        project: {
            name: "AI Productivity Platform",
            description:
                "Built a web application with AI-powered productivity tools."
        }

    };


    // ========================================
    // ESCAPE HTML CONTENT
    // ========================================

    function escapeHTML(value) {

        return String(value ?? "")

            .replace(/&/g, "&amp;")

            .replace(/</g, "&lt;")

            .replace(/>/g, "&gt;")

            .replace(/"/g, "&quot;")

            .replace(/'/g, "&#39;");

    }


    // ========================================
    // CACHE HTML ELEMENTS
    // ========================================

    function cacheElements() {

        elements = {

            studio:
                document.getElementById("resumeStudio"),

            gallery:
                document.getElementById("resumeTemplateGallery"),

            grid:
                document.getElementById("resumeTemplateGrid"),

            filters:
                document.getElementById("resumeTemplateFilters"),

            count:
                document.getElementById("resumeTemplateCount"),

            emptyState:
                document.getElementById("resumeEmptyState"),

            selectedName:
                document.getElementById("selectedResumeTemplateName"),

            selectedDescription:
                document.getElementById("selectedResumeTemplateDescription"),

            useButton:
                document.getElementById("useResumeTemplateBtn"),

            informationForm:
                document.getElementById("resumeInformationForm"),

            backButton:
                document.getElementById("backToResumeTemplates"),

            modal:
                document.getElementById("resumePreviewModal"),

            modalName:
                document.getElementById("resumeModalTemplateName"),

            modalDescription:
                document.getElementById("resumeModalTemplateDescription"),

            modalPreview:
                document.getElementById("resumeModalPreview"),

            modalClose:
                document.getElementById("closeResumePreview"),

            modalSelect:
                document.getElementById("selectPreviewTemplate")

        };

    }


    // ========================================
    // CREATE TEMPLATE PREVIEW
    // ========================================

    
function createTemplatePreview(template) {

    return `
        <div class="rs-preview-frame">

            ${window.ResumeRenderer.render(template.id)}

        </div>
    `;

}


// ========================================
// RESPONSIVE RESUME PREVIEW SCALING
// ========================================

function resizeResumePreviews() {

    document.querySelectorAll(".rs-preview-frame")
        .forEach(frame => {

            const container = frame.parentElement;

            const resume =
                frame.querySelector(".rs-document");

            if (!container || !resume) return;

            if (!container.clientWidth) return;

            const style = getComputedStyle(container);

            const horizontalPadding =
                parseFloat(style.paddingLeft) +
                parseFloat(style.paddingRight);

            const verticalPadding =
                parseFloat(style.paddingTop) +
                parseFloat(style.paddingBottom);

            const availableWidth =
                container.clientWidth - horizontalPadding;

            const documentWidth = resume.offsetWidth;

            const documentHeight = resume.offsetHeight;

            const isModal =
                container.id === "resumeModalPreview";

            const availableHeight = isModal

                ? Infinity

                : container.clientHeight - verticalPadding;

            const scale = Math.min(
                availableWidth / documentWidth,
                availableHeight / documentHeight,
                1
            );

            if (!Number.isFinite(scale) || scale <= 0) {

                return;

            }

            frame.style.width =
                `${documentWidth * scale}px`;

            frame.style.height =
                `${documentHeight * scale}px`;

            resume.style.transform =
                `scale(${scale})`;

        });

}


    // ========================================
    // CREATE TEMPLATE CARD
    // ========================================

    function createTemplateCard(template) {

        const isSelected =
            resumeState.selectedTemplate === template.id;

        const layoutLabel =
            template.layout === "two-column"

                ? "Two Column"

                : "Single Column";

        return `

            <article
                class="resume-template-card ${isSelected ? "selected" : ""}"
                data-template-id="${escapeHTML(template.id)}"
            >

                <div class="resume-template-preview">

                    <span class="resume-template-badge">
                        ${escapeHTML(template.category)}
                    </span>

                    <span
                        class="resume-template-check"
                        aria-hidden="true"
                    >
                        &#10003;
                    </span>

                    ${createTemplatePreview(template)}

                </div>

                <div class="resume-template-info">

                    <h3>
                        ${escapeHTML(template.name)}
                    </h3>

                    <p>
                        ${escapeHTML(template.description)}
                    </p>

                    <div class="resume-template-meta">

                        <span>${layoutLabel}</span>

                        ${template.atsFriendly

                            ? "<span>ATS Focused</span>"

                            : "<span>Visual Design</span>"

                        }

                    </div>

                    <div class="resume-template-actions">

                        <button
                            type="button"
                            class="resume-preview-btn"
                            data-action="preview"
                            data-template-id="${escapeHTML(template.id)}"
                        >
                            Preview
                        </button>

                        <button
                            type="button"
                            class="resume-select-btn"
                            data-action="select"
                            data-template-id="${escapeHTML(template.id)}"
                            aria-pressed="${isSelected}"
                        >
                            ${isSelected ? "Selected" : "Select"}
                        </button>

                    </div>

                </div>

            </article>

        `;

    }


    // ========================================
    // RENDER TEMPLATE GALLERY
    // ========================================

    function renderTemplates() {

        const templates =
            window.ResumeTemplateRegistry.filter(
                resumeState.activeCategory
            );

        elements.grid.innerHTML = templates

            .map(createTemplateCard)

            .join("");

        elements.count.textContent =

            `${templates.length} ${templates.length === 1 ? "Template" : "Templates"}`;

        elements.emptyState.hidden =
            templates.length > 0;

        elements.grid.hidden =
            templates.length === 0;

            requestAnimationFrame(resizeResumePreviews);

    }


    // ========================================
    // SELECT RESUME TEMPLATE
    // ========================================

    function selectTemplate(templateId) {

        const template =
            window.ResumeTemplateRegistry.getById(
                templateId
            );

        if (!template) return;

        resumeState.selectedTemplate = template.id;

        updateSelection();

    }


    // ========================================
    // UPDATE SELECTED TEMPLATE UI
    // ========================================

    function updateSelection() {

        const template =
            window.ResumeTemplateRegistry.getById(
                resumeState.selectedTemplate
            );

        elements.selectedName.textContent =

            template

                ? template.name

                : "No template selected";

        elements.selectedDescription.textContent =

            template

                ? template.description

                : "Select a design to continue.";

        elements.useButton.disabled = !template;

        elements.grid

            .querySelectorAll(".resume-template-card")

            .forEach(card => {

                const selected =
                    card.dataset.templateId ===
                    resumeState.selectedTemplate;

                card.classList.toggle(
                    "selected",
                    selected
                );

                const button =
                    card.querySelector(".resume-select-btn");

                button.textContent =
                    selected ? "Selected" : "Select";

                button.setAttribute(
                    "aria-pressed",
                    String(selected)
                );

            });

    }


    // ========================================
    // FILTER TEMPLATES
    // ========================================

    function filterTemplates(category) {

        resumeState.activeCategory = category;

        elements.filters

            .querySelectorAll(".resume-filter")

            .forEach(button => {

                const active =
                    button.dataset.category === category;

                button.classList.toggle(
                    "active",
                    active
                );

                button.setAttribute(
                    "aria-pressed",
                    String(active)
                );

            });

        renderTemplates();

    }


    // ========================================
    // OPEN TEMPLATE PREVIEW
    // ========================================

    function openTemplatePreview(templateId) {

        const template =
            window.ResumeTemplateRegistry.getById(
                templateId
            );

        if (!template) return;

        resumeState.previewTemplate = template.id;

        elements.modalName.textContent =
            template.name;

        elements.modalDescription.textContent =
            template.description;

        elements.modalPreview.innerHTML =
            createTemplatePreview(template);

        if (!elements.modal.open) {

            elements.modal.showModal();

        }
        requestAnimationFrame(resizeResumePreviews);

    }


    // ========================================
    // CLOSE TEMPLATE PREVIEW
    // ========================================

    function closeTemplatePreview() {

        if (elements.modal.open) {

            elements.modal.close();

        }

        resumeState.previewTemplate = null;

    }


    // ========================================
    // UPDATE PROGRESS STEPS
    // ========================================

    function updateProgress(step) {

        resumeState.currentStep = step;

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
    // CONTINUE TO RESUME INFORMATION
    // ========================================

  
function useSelectedTemplate() {

    if (!resumeState.selectedTemplate) {

        return;

    }

    if (window.ResumeForm?.isGenerating()) {

        return;

    }


    // Hide final preview if visible.

    const finalPreview =
        document.getElementById(
            "resumeFinalPreview"
        );

    if (finalPreview) {

        finalPreview.hidden = true;

    }


    // Open information form.

    elements.gallery.hidden = true;

    elements.informationForm.hidden = false;


    window.ResumeForm.open(
        resumeState.selectedTemplate
    );


    updateProgress(2);


    elements.backButton.focus({
        preventScroll: true
    });


    requestAnimationFrame(
        scrollResumeToTop
    );


    console.log(
        "Selected resume template:",
        resumeState.selectedTemplate
    );

}


    // ========================================
    // BACK TO TEMPLATE GALLERY
    // ========================================

function backToTemplates() {

    if (window.ResumeForm?.isGenerating()) {

        return;

    }


    // Hide final resume preview.

    const finalPreview =
        document.getElementById(
            "resumeFinalPreview"
        );

    if (finalPreview) {

        finalPreview.hidden = true;

    }


    // Return to template gallery.

    elements.informationForm.hidden = true;

    elements.gallery.hidden = false;


    updateProgress(1);

    updateSelection();


    elements.useButton.focus({
        preventScroll: true
    });


    requestAnimationFrame(
        scrollResumeToTop
    );

}



    // ========================================
    // REGISTER EVENT LISTENERS
    // ========================================

    function bindEvents() {

        // Category filters

        elements.filters.addEventListener(
            "click",
            event => {

                const button =
                    event.target.closest(".resume-filter");

                if (!button) return;

                filterTemplates(
                    button.dataset.category
                );

            }
        );


        // Dynamic template card buttons

        elements.grid.addEventListener(
            "click",
            event => {

                const button =
                    event.target.closest("[data-action]");

                if (!button) return;

                const templateId =
                    button.dataset.templateId;

                const action =
                    button.dataset.action;

                if (action === "preview") {

                    openTemplatePreview(templateId);

                }

                if (action === "select") {

                    selectTemplate(templateId);

                }

            }
        );


        // Continue button

        elements.useButton.addEventListener(
            "click",
            useSelectedTemplate
        );


        // Back button

        elements.backButton.addEventListener(
            "click",
            backToTemplates
        );


        // Close preview

        elements.modalClose.addEventListener(
            "click",
            closeTemplatePreview
        );


        // Select template from modal

        elements.modalSelect.addEventListener(
            "click",
            () => {

                const templateId =
                    resumeState.previewTemplate;

                if (!templateId) return;

                selectTemplate(templateId);

                closeTemplatePreview();

                useSelectedTemplate();

            }
        );


        // Close modal by clicking outside

        elements.modal.addEventListener(
            "click",
            event => {

                if (event.target === elements.modal) {

                    closeTemplatePreview();

                }

            }
        );


        // Reset preview state when modal closes

        elements.modal.addEventListener(
            "close",
            () => {

                resumeState.previewTemplate = null;

            }
        );

    }


    // ========================================
    // INITIALIZE RESUME STUDIO
    // ========================================

   function initializeResumeStudio() {

    if (initialized) return;

    if (!window.ResumeTemplateRegistry) {
        console.error("Resume template registry not loaded.");
        return;
    }

    if (!window.ResumeRenderer) {
        console.error("Resume renderer not loaded.");
        return;
    }

    cacheElements();

    const missingElements = Object.entries(elements)
        .filter(([, element]) => !element)
        .map(([name]) => name);

    if (missingElements.length) {
        console.error(
            "Resume Studio missing HTML elements:",
            missingElements
        );
        return;
    }

    renderTemplates();

    updateSelection();

    updateProgress(1);

    bindEvents();

    initialized = true;

    // Observe only after caching HTML elements

    if (
        typeof ResizeObserver !== "undefined" &&
        elements.studio instanceof Element
    ) {
        const previewObserver = new ResizeObserver(() => {
            requestAnimationFrame(resizeResumePreviews);
        });

        previewObserver.observe(elements.studio);
    }

    window.addEventListener(
        "resize",
        resizeResumePreviews
    );

    requestAnimationFrame(resizeResumePreviews);

    console.log(
        "WorkMantra Resume Studio initialized."
    );

}

    // ========================================
    // PUBLIC RESUME STUDIO API
    // ========================================

    window.ResumeStudio = {

        initialize: initializeResumeStudio,

        selectTemplate,

        backToTemplates,

        getSelectedTemplate: function () {

            return resumeState.selectedTemplate;

        },

        getState: function () {

            return JSON.parse(
                JSON.stringify(resumeState)
            );

        }

    };


    // ========================================
    // INITIALIZE AFTER DOM LOAD
    // ========================================

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initializeResumeStudio
        );

    } else {

        initializeResumeStudio();

    }

})();

function scrollResumeToTop() {
    const resumeStudio = document.getElementById("resumeStudio");

    if (resumeStudio) {
        resumeStudio.scrollTo({
            top: 0,
            left: 0,
            behavior: "instant"
        });
    }
}


