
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

        elements.gallery.hidden = true;

        elements.informationForm.hidden = false;
        window.ResumeForm.open(resumeState.selectedTemplate);

        updateProgress(2);

        // Reset scroll position
requestAnimationFrame(scrollResumeToTop);
        elements.backButton.focus();

        console.log(
            "Selected resume template:",
            resumeState.selectedTemplate
        );

    }


    // ========================================
    // BACK TO TEMPLATE GALLERY
    // ========================================

    function backToTemplates() {

        elements.informationForm.hidden = true;

        elements.gallery.hidden = false;

        updateProgress(1);
       
        requestAnimationFrame(scrollResumeToTop);
        updateSelection();

        elements.useButton.focus();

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


/* ========================================
   WORKMANTRA - RESUME FORM CONTROLLER
   ======================================== */

(function () {

    "use strict";

    let initialized = false;
    let selectedTemplate = null;
    let entryCounter = 0;

    const tags = {
        skills: [],
        certifications: [],
        achievements: []
    };

    const $ = id => document.getElementById(id);


    // ========================================
    // DYNAMIC SECTION CONFIGURATION
    // ========================================

    const sections = {

        experience: {
            title: "Work Experience",
            list: "rfExperienceList",
            empty: "rfExperienceEmpty",
            button: "rfAddExperience",
            fields: [
                ["role", "Job Title", "Software Developer"],
                ["company", "Company Name", "Company name"],
                ["duration", "Duration", "2024 - Present"],
                ["description", "Responsibilities", "Describe your work", true]
            ]
        },

        education: {
            title: "Education",
            list: "rfEducationList",
            empty: "rfEducationEmpty",
            button: "rfAddEducation",
            fields: [
                ["degree", "Degree / Qualification", "B.Sc. Computer Science"],
                ["institution", "Institution", "University name"],
                ["duration", "Duration", "2021 - 2024"]
            ]
        },

        projects: {
            title: "Project",
            list: "rfProjectsList",
            empty: "rfProjectsEmpty",
            button: "rfAddProject",
            fields: [
                ["name", "Project Name", "Project name"],
                ["description", "Project Description", "Describe your project", true]
            ]
        }

    };


    // ========================================
    // CREATE HTML ELEMENT
    // ========================================

    function createElement(tag, className, text) {

        const element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        if (text !== undefined) {
            element.textContent = text;
        }

        return element;

    }


    // ========================================
    // ADD DYNAMIC ENTRY
    // ========================================

    function addEntry(type) {

        const config = sections[type];

        const item = createElement(
            "div",
            "rf-dynamic-item"
        );

        const header = createElement(
            "div",
            "rf-dynamic-header"
        );

        const title = createElement(
            "span",
            "rf-dynamic-title",
            config.title
        );

        const remove = createElement(
            "button",
            "rf-remove-btn",
            "Remove"
        );

        remove.type = "button";

        remove.addEventListener("click", () => {

            item.remove();

            updateEmptyState(type);
            updateForm();

        });

        header.append(title, remove);

        const grid = createElement(
            "div",
            "rf-field-grid"
        );

        config.fields.forEach(field => {

            const [key, labelText, placeholder, multiline] = field;

            const wrapper = createElement(
                "div",
                multiline
                    ? "rf-field rf-field-full"
                    : "rf-field"
            );

            const input = createElement(
                multiline ? "textarea" : "input"
            );

            input.id = `rfDynamic${++entryCounter}`;
            input.dataset.field = key;
            input.placeholder = placeholder;
            input.maxLength = multiline ? 2000 : 200;

            if (multiline) {
                input.rows = 4;
            } else {
                input.type = "text";
            }

            const label = createElement(
                "label",
                "",
                labelText
            );

            label.htmlFor = input.id;

            wrapper.append(label, input);
            grid.appendChild(wrapper);

        });

        item.append(header, grid);

        $(config.list).appendChild(item);

        updateEmptyState(type);
        updateForm();

        item.querySelector("input, textarea").focus();

    }


    // ========================================
    // UPDATE EMPTY STATE
    // ========================================

    function updateEmptyState(type) {

        const config = sections[type];

        $(config.empty).hidden =
            $(config.list).children.length > 0;

    }


    // ========================================
    // COLLECT DYNAMIC ENTRIES
    // ========================================

    function collectEntries(type) {

        const config = sections[type];

        return Array.from(
            $(config.list).querySelectorAll(".rf-dynamic-item")
        )
        .map(item => {

            const data = {};

            item.querySelectorAll("[data-field]")
                .forEach(input => {

                    data[input.dataset.field] =
                        input.value.trim();

                });

            return data;

        })
        .filter(item =>
            Object.values(item).some(Boolean)
        );

    }


    // ========================================
    // TAG CONFIGURATION
    // ========================================

    const tagConfig = {

        skills: {
            input: "rfSkillInput",
            button: "rfAddSkill",
            list: "rfSkillsList"
        },

        certifications: {
            input: "rfCertificationInput",
            button: "rfAddCertification",
            list: "rfCertificationsList"
        },

        achievements: {
            input: "rfAchievementInput",
            button: "rfAddAchievement",
            list: "rfAchievementsList"
        }

    };


    // ========================================
    // ADD TAG
    // ========================================

    function addTag(type) {

        const config = tagConfig[type];

        const input = $(config.input);

        const value = input.value.trim();

        if (!value) return;

        const duplicate = tags[type].some(
            tag => tag.toLowerCase() === value.toLowerCase()
        );

        if (duplicate) {

            setStatus("This item already exists.", "error");

            return;

        }

        tags[type].push(value);

        input.value = "";

        renderTags(type);
        updateForm();

        input.focus();

    }


    // ========================================
    // RENDER TAGS
    // ========================================

    function renderTags(type) {

        const container = $(tagConfig[type].list);

        container.replaceChildren();

        tags[type].forEach((value, index) => {

            const tag = createElement(
                "span",
                "rf-tag"
            );

            const text = createElement(
                "span",
                "rf-tag-text",
                value
            );

            const remove = createElement(
                "button",
                "rf-tag-remove",
                "×"
            );

            remove.type = "button";

            remove.setAttribute(
                "aria-label",
                `Remove ${value}`
            );

            remove.addEventListener("click", () => {

                tags[type].splice(index, 1);

                renderTags(type);
                updateForm();

            });

            tag.append(text, remove);

            container.appendChild(tag);

        });

    }


    // ========================================
    // COLLECT COMPLETE RESUME DATA
    // ========================================

    function getData() {

        return {

            personalInfo: {

                name: $("rfFullName").value.trim(),
                role: $("rfRole").value.trim(),
                email: $("rfEmail").value.trim(),
                phone: $("rfPhone").value.trim(),
                location: $("rfLocation").value.trim(),
                portfolio: $("rfPortfolio").value.trim()

            },

            summary: $("rfSummary").value.trim(),

            experience: collectEntries("experience"),

            education: collectEntries("education"),

            projects: collectEntries("projects"),

            skills: [...tags.skills],

            certifications: [...tags.certifications],

            achievements: [...tags.achievements]

        };

    }


    // ========================================
    // SUMMARY CHARACTER COUNTER
    // ========================================

    function updateCharacterCount() {

        $("rfSummaryCount").textContent =
            $("rfSummary").value.length;

    }


    // ========================================
    // RESUME COMPLETION
    // ========================================

    function updateCompletion() {

        const data = getData();

        const info = data.personalInfo;

        const checks = [

            Boolean(info.name),

            Boolean(info.role),

            Boolean(
                (info.email && $("rfEmail").validity.valid)
                || info.phone
            ),

            Boolean(info.location),

            Boolean(data.summary),

            data.skills.length > 0,

            data.education.some(
                item => item.degree && item.institution
            ),

            data.experience.some(
                item => item.role && item.company
            ) || data.projects.some(
                item => item.name && item.description
            )

        ];

        const completed = checks.filter(Boolean).length;

        const percentage = Math.round(
            completed / checks.length * 100
        );

        $("rfCompletionValue").textContent =
            `${percentage}%`;

        $("rfCompletionBar").style.width =
            `${percentage}%`;

        $("rfCompletionProgress").setAttribute(
            "aria-valuenow",
            percentage
        );

        $("rfGenerateResume").disabled =
            !selectedTemplate ||
            !info.name ||
            !$("resumeDetailsForm").checkValidity();

    }


    // ========================================
    // SCALE SELECTED TEMPLATE PREVIEW
    // ========================================

    function resizePreview() {

        const container = $("rfSelectedTemplatePreview");

        const frame = container.firstElementChild;

        const resume = frame?.querySelector(".rs-document");

        if (!resume || !container.clientWidth) return;

        const style = getComputedStyle(container);

        const width = container.clientWidth
            - parseFloat(style.paddingLeft)
            - parseFloat(style.paddingRight);

        const scale = Math.min(
            width / resume.offsetWidth,
            1
        );

        if (!Number.isFinite(scale) || scale <= 0) return;

        frame.style.width =
            `${resume.offsetWidth * scale}px`;

        frame.style.height =
            `${resume.offsetHeight * scale}px`;

        resume.style.transform = `scale(${scale})`;

    }


    // ========================================
    // DISPLAY SELECTED TEMPLATE
    // ========================================

    function renderSelectedTemplate() {

        if (!selectedTemplate) return;

        const template =
            window.ResumeTemplateRegistry.getById(
                selectedTemplate
            );

        if (!template) return;

        $("rfSelectedTemplateName").textContent =
            template.name;

        const container = $("rfSelectedTemplatePreview");

        const frame = createElement("div");

        frame.style.position = "relative";
        frame.style.overflow = "hidden";
        frame.style.flexShrink = "0";

        frame.innerHTML =
            window.ResumeRenderer.render(selectedTemplate);

        const resume = frame.querySelector(".rs-document");

        if (!resume) return;

        resume.style.position = "absolute";
        resume.style.top = "0";
        resume.style.left = "0";
        resume.style.transformOrigin = "top left";

        container.replaceChildren(frame);

        requestAnimationFrame(resizePreview);

    }


    // ========================================
    // FORM STATUS MESSAGE
    // ========================================

    function setStatus(message, type = "") {

        const status = $("rfFormStatus");

        status.textContent = message;

        status.classList.remove(
            "rf-error",
            "rf-success"
        );

        if (type) {
            status.classList.add(`rf-${type}`);
        }

    }


    // ========================================
    // UPDATE FORM
    // ========================================

    function updateForm() {

        updateCharacterCount();
        updateCompletion();
        setStatus("");

    }


    // ========================================
    // HANDLE FORM SUBMISSION
    // ========================================

    function handleSubmit(event) {

        event.preventDefault();

        const data = getData();

        if (!selectedTemplate || !data.personalInfo.name) {

            setStatus(
                "Please select a template and enter your name.",
                "error"
            );

            return;

        }

        if (!$("resumeDetailsForm").reportValidity()) {
            return;
        }

        setStatus(
            "Resume details are ready. AI generation will be connected in the next step.",
            "success"
        );

    }


    // ========================================
    // INITIALIZE FORM CONTROLLER
    // ========================================

    function initialize() {

        if (initialized) return;

        const form = $("resumeDetailsForm");

        if (!form) return;

        Object.keys(sections).forEach(type => {

            $(sections[type].button)
                .addEventListener("click", () => {
                    addEntry(type);
                });

            updateEmptyState(type);

        });

        Object.keys(tagConfig).forEach(type => {

            const config = tagConfig[type];

            $(config.button)
                .addEventListener("click", () => {
                    addTag(type);
                });

            $(config.input)
                .addEventListener("keydown", event => {

                    if (event.key === "Enter") {

                        event.preventDefault();

                        addTag(type);

                    }

                });

        });

        form.addEventListener("input", updateForm);

        form.addEventListener("submit", handleSubmit);

        $("rfChangeTemplate")
            .addEventListener("click", () => {

                window.ResumeStudio.backToTemplates();

            });

        window.addEventListener("resize", resizePreview);

        if (typeof ResizeObserver !== "undefined") {

            const observer = new ResizeObserver(() => {

                requestAnimationFrame(resizePreview);

            });

            observer.observe(
                $("rfSelectedTemplatePreview")
            );

        }

        initialized = true;

        updateForm();

        console.log(
            "WorkMantra Resume Form initialized."
        );

    }


    // ========================================
    // OPEN FORM WITH SELECTED TEMPLATE
    // ========================================

    function open(templateId) {

        initialize();

        selectedTemplate = templateId;

        renderSelectedTemplate();

        updateForm();

    }


    // ========================================
    // PUBLIC FORM API
    // ========================================

    window.ResumeForm = {

        initialize,

        open,

        getData,

        getSelectedTemplate: () => selectedTemplate

    };

})();
