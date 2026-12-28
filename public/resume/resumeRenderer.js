
// ========================================
// WORKMANTRA RESUME RENDERING ENGINE
// ========================================

(function () {

    "use strict";

    function escapeHTML(value) {

        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");

    }

    // ========================================
    // SAMPLE RESUME DATA
    // ========================================

    const sampleData = {

        personalInfo: {
            name: "Alex Sharma",
            role: "Software Developer",
            email: "alex@example.com",
            phone: "+91 XXXXX XXXXX",
            location: "Mumbai, India"
        },

        summary:
            "Software developer with experience in building responsive web applications, integrating APIs and developing user-focused software solutions.",

        skills: [
            "JavaScript",
            "Node.js",
            "Express.js",
            "HTML & CSS",
            "SQL",
            "Git"
        ],

        experience: [
            {
                role: "Software Developer",
                company: "Example Technologies",
                duration: "2024 - Present",
                description:
                    "Developed responsive web applications and integrated REST APIs. Collaborated with team members to improve application performance."
            },
            {
                role: "Development Intern",
                company: "Example Digital",
                duration: "2023 - 2024",
                description:
                    "Assisted in frontend development, testing and documentation."
            }
        ],

        education: [
            {
                degree: "Bachelor of Computer Science",
                institution: "Example University",
                duration: "2020 - 2023"
            }
        ],

        projects: [
            {
                name: "AI Productivity Platform",
                description:
                    "Developed a web application with AI-powered writing and productivity tools."
            }
        ],

        certifications: [
            "Web Development Fundamentals"
        ],

        achievements: [
            "Completed a full-stack application project."
        ]

    };


    // ========================================
    // SHARED SECTION GENERATOR
    // ========================================

    function createSection(title, content) {

        if (!content) return "";

        return `
            <section class="rs-section">
                <h2>${escapeHTML(title)}</h2>
                ${content}
            </section>
        `;

    }


    // ========================================
    // LIST RENDERER
    // ========================================

    function renderList(items) {

        if (!Array.isArray(items) || !items.length) {

            return "";

        }

        const validItems = items.filter(
            item => typeof item === "string" && item.trim()
        );

        if (!validItems.length) return "";

        return `
            <ul class="rs-list">
                ${validItems.map(item => `
                    <li>${escapeHTML(item)}</li>
                `).join("")}
            </ul>
        `;

    }


    // ========================================
    // EXPERIENCE RENDERER
    // ========================================

    function renderExperience(items = []) {

        return items.map(item => `

            <div class="rs-entry">

                <h3>${escapeHTML(item.role)}</h3>

                <div class="rs-entry-meta">
                    ${escapeHTML(item.company)}
                    ${item.duration
                        ? " | " + escapeHTML(item.duration)
                        : ""}
                </div>

                <p>${escapeHTML(item.description)}</p>

            </div>

        `).join("");

    }


    // ========================================
    // EDUCATION RENDERER
    // ========================================

    function renderEducation(items = []) {

        return items.map(item => `

            <div class="rs-entry">

                <h3>${escapeHTML(item.degree)}</h3>

                <p>${escapeHTML(item.institution)}</p>

                <div class="rs-entry-meta">
                    ${escapeHTML(item.duration)}
                </div>

            </div>

        `).join("");

    }


    // ========================================
    // PROJECT RENDERER
    // ========================================

    function renderProjects(items = []) {

        return items.map(item => `

            <div class="rs-entry">

                <h3>${escapeHTML(item.name)}</h3>

                <p>${escapeHTML(item.description)}</p>

            </div>

        `).join("");

    }


    // ========================================
    // PERSONAL INFORMATION
    // ========================================

    function renderContact(info = {}) {

        const contacts = [
            info.email,
            info.phone,
            info.location
        ].filter(Boolean);

        return `
            <div class="rs-contact">
                ${contacts.map(item => `
                    <span>${escapeHTML(item)}</span>
                `).join("")}
            </div>
        `;

    }


    function renderHeader(info = {}, includeContact = true) {

        return `

            <header class="rs-header">

                <h1>${escapeHTML(info.name)}</h1>

                <div class="rs-role">
                    ${escapeHTML(info.role)}
                </div>

                ${includeContact
                    ? renderContact(info)
                    : ""}

            </header>

        `;

    }


    // ========================================
    // GENERATE RESUME SECTIONS
    // ========================================

    function buildSections(data) {

        return {

            summary: createSection(
                "Professional Summary",
                data.summary
                    ? `<p>${escapeHTML(data.summary)}</p>`
                    : ""
            ),

            experience: createSection(
                "Work Experience",
                renderExperience(data.experience)
            ),

            education: createSection(
                "Education",
                renderEducation(data.education)
            ),

            skills: createSection(
                "Skills",
                renderList(data.skills)
            ),

            projects: createSection(
                "Projects",
                renderProjects(data.projects)
            ),

            certifications: createSection(
                "Certifications",
                renderList(data.certifications)
            ),

            achievements: createSection(
                "Achievements",
                renderList(data.achievements)
            )

        };

    }


    // ========================================
    // MAIN RESUME RENDERER
    // ========================================

    function renderResume(templateId, data = sampleData) {

        const template =
            window.ResumeTemplateRegistry.getById(
                templateId
            );

        if (!template) {

            throw new Error("Invalid resume template.");

        }

        const sections = buildSections(data);

        const info = data.personalInfo || {};

        // Preserve populated sections even if they
        // are not listed in the template registry.

        const sectionOrder = [...new Set([
            ...template.sections,
            ...Object.keys(sections)
        ])];


        // TWO-COLUMN TEMPLATES

        if (template.layout === "two-column") {

            const sidebarSections = [
                "skills",
                "education",
                "certifications"
            ];

            const mainSections = sectionOrder.filter(
                key => !sidebarSections.includes(key)
            );

            return `

                <article class="rs-document ${escapeHTML(template.cssClass)}">

                    <aside class="rs-sidebar">

                        ${createSection(
                            "Contact",
                            renderContact(info)
                        )}

                        ${sidebarSections.map(
                            key => sections[key] || ""
                        ).join("")}

                    </aside>

                    <main class="rs-main">

                        ${renderHeader(info, false)}

                        ${mainSections.map(
                            key => sections[key] || ""
                        ).join("")}

                    </main>

                </article>

            `;

        }


        // SINGLE-COLUMN TEMPLATES

        return `

            <article class="rs-document ${escapeHTML(template.cssClass)}">

                ${renderHeader(info)}

                <div class="rs-body">

                    ${sectionOrder.map(
                        key => sections[key] || ""
                    ).join("")}

                </div>

            </article>

        `;

    }


    // ========================================
    // PUBLIC RENDERER API
    // ========================================

    window.ResumeRenderer = {

        render: renderResume,

        getSampleData: function () {

            return JSON.parse(
                JSON.stringify(sampleData)
            );

        }

    };

})();
