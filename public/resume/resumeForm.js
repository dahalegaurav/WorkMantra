/* ========================================
   WORKMANTRA - RESUME FORM CONTROLLER
   ======================================== */

(function () {

    "use strict";

    let initialized = false;
    let selectedTemplate = null;
    let entryCounter = 0;
    let isGenerating = false;
    let generatedResume = null;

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
            isGenerating ||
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

    function renderSelectedTemplate(data) {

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
            window.ResumeRenderer.render(selectedTemplate, data);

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
        if (isGenerating) return;
        if (generatedResume) {
            generatedResume = null;
            renderSelectedTemplate();
        }

        updateCharacterCount();
        updateCompletion();
        setStatus("");

    }


    // ========================================
    // HANDLE FORM SUBMISSION
    // ========================================

    async function requestResumeGeneration(data) {
        const response = await fetch("/api/resume/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: AbortSignal.timeout(150000),
            body: JSON.stringify(data)
        });
        let result;
        try { result = await response.json(); }
        catch { throw new Error("Server returned an invalid response."); }
        if (!response.ok || !result?.success) {
            throw new Error(Array.isArray(result?.errors)
                ? result.errors.map(item => `${item.field}: ${item.message}`).join("\n")
                : result?.message || "Unable to generate resume.");
        }
        if (!result.data || !result.originalData || !result.metadata ||
            !Array.isArray(result.changes) ||
            result.data.templateId !== data.templateId ||
            result.originalData.templateId !== data.templateId) {
            throw new Error("Invalid resume generation response.");
        }
        return result;
    }

    function setGeneratingState(loading) {
        isGenerating = loading;
        const button = $("rfGenerateResume");
        button.classList.toggle("rf-generating", loading);
        button.setAttribute("aria-busy", String(loading));
        button.textContent = loading ? "Generating Resume..." : "Generate Resume";
        $("resumeDetailsForm").inert = loading;
        $("rfChangeTemplate").disabled = loading;
        $("backToResumeTemplates").disabled = loading;
        updateCompletion();
    }

    
/* ========================================
   HANDLE RESUME GENERATION
   ======================================== */

async function handleSubmit(event) {

    event.preventDefault();

    if (isGenerating) return;


    // Validate selected template.

    if (!selectedTemplate) {

        setStatus(
            "Please select a resume template.",
            "error"
        );

        return;

    }


    // Validate resume form.

    const form = $("resumeDetailsForm");

    if (!form.reportValidity()) {

        return;

    }


    // Collect resume information.

    const resumeData = {

        ...getData(),

        templateId: selectedTemplate

    };


    if (!resumeData.personalInfo.name) {

        setStatus(
            "Please enter your full name.",
            "error"
        );

        return;

    }


    // Reset previous generation.

    generatedResume = null;

    let generationResult = null;


    // Start loading.

    setGeneratingState(true);

    setStatus(
        "Preparing your professional resume..."
    );


    try {

        // Call backend API.

        const result =
            await requestResumeGeneration(
                resumeData
            );


        // Update sidebar preview.

       renderSelectedTemplate(
    result.originalData
);  


        // Store complete generation response.

        generatedResume = result;

        generationResult = result;


        // Update generation status.

        if (result.metadata.requiresReview) {

            setStatus(
                `Resume prepared successfully. ${result.changes.length} AI suggestions are ready for review.`,
                "success"
            );

        } else if (result.warning) {

            setStatus(result.warning);

        } else {

            setStatus(
                "Resume generated successfully.",
                "success"
            );

        }


        console.log(
            "Resume generation completed.",
            result.metadata
        );


    } catch (error) {

        generatedResume = null;

        console.error(
            "Resume generation failed:",
            error.message
        );

        const message =
            error.name === "TimeoutError"

                ? "Resume generation timed out. Please try again."

                : error.message;


        setStatus(

            message ||
            "Unable to generate resume.",

            "error"

        );


    } finally {

        // Restore form controls before navigation.

        setGeneratingState(false);

    }


    // ========================================
    // OPEN PROFESSIONAL FINAL PREVIEW
    // ========================================

    if (generationResult) {

        try {

            if (!window.ResumePreview) {

                throw new Error(
                    "Resume Preview controller is not loaded."
                );

            }


            const previewOpened =
                window.ResumePreview.open(
                    generationResult
                );


            if (!previewOpened) {

                throw new Error(
                    "Unable to open the final resume preview."
                );

            }


        } catch (error) {

            console.error(
                "Resume Preview Error:",
                error.message
            );


            // Keep generated resume information.

            setStatus(

                "Resume generated successfully, but the final preview could not be opened.",

                "error"

            );

        }

    }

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
        if (isGenerating) return;
        generatedResume = null;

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

        getSelectedTemplate: () => selectedTemplate,
        getGeneratedResume: () => structuredClone(generatedResume),
        isGenerating: () => isGenerating

    };

})();
