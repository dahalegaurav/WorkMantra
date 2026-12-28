
// ========================================
// WORKMANTRA RESUME TEMPLATE REGISTRY
// ========================================

const RESUME_TEMPLATES = [

    // TEMPLATE 01
    {
        id: "modern",

        name: "Modern Professional",

        description:
            "A modern two-column resume for corporate and technology professionals.",

        category: "Professional",

        layout: "two-column",

        primaryColor: "#243E53",

        secondaryColor: "#EAF0F5",

        cssClass: "resume-modern",

        stylesheet: "/resume/templates/modern.css",

        atsFriendly: false,

        sections: [
            "summary",
            "experience",
            "skills",
            "education",
            "projects",
            "certifications"
        ]
    },

    // TEMPLATE 02
    {
        id: "classic",

        name: "Classic ATS",

        description:
            "A simple single-column resume with standard professional headings.",

        category: "ATS Focused",

        layout: "single-column",

        primaryColor: "#333333",

        secondaryColor: "#F5F5F5",

        cssClass: "resume-classic",

        stylesheet: "/resume/templates/classic.css",

        atsFriendly: true,

        sections: [
            "summary",
            "skills",
            "experience",
            "education",
            "projects",
            "certifications"
        ]
    },

    // TEMPLATE 03
    {
        id: "executive",

        name: "Executive",

        description:
            "A sophisticated resume designed for leadership and management roles.",

        category: "Executive",

        layout: "single-column",

        primaryColor: "#254D43",

        secondaryColor: "#E7F0EC",

        cssClass: "resume-executive",

        stylesheet: "/resume/templates/executive.css",

        atsFriendly: true,

        sections: [
            "summary",
            "experience",
            "achievements",
            "skills",
            "education",
            "certifications"
        ]
    },

    // TEMPLATE 04
    {
        id: "creative",

        name: "Creative",

        description:
            "A distinctive and colorful design for creative professionals.",

        category: "Creative",

        layout: "two-column",

        primaryColor: "#78598D",

        secondaryColor: "#F2EBF7",

        cssClass: "resume-creative",

        stylesheet: "/resume/templates/creative.css",

        atsFriendly: false,

        sections: [
            "summary",
            "projects",
            "skills",
            "experience",
            "education",
            "certifications"
        ]
    },

    // TEMPLATE 05
    {
        id: "minimal",

        name: "Minimalist",

        description:
            "A clean and elegant resume focused on typography and readability.",

        category: "Minimal",

        layout: "single-column",

        primaryColor: "#444444",

        secondaryColor: "#FAFAFA",

        cssClass: "resume-minimal",

        stylesheet: "/resume/templates/minimal.css",

        atsFriendly: true,

        sections: [
            "summary",
            "experience",
            "skills",
            "education",
            "projects",
            "certifications"
        ]
    },

    // TEMPLATE 06
    {
        id: "graduate",

        name: "Graduate",

        description:
            "An education-focused resume for students, freshers and entry-level candidates.",

        category: "Entry Level",

        layout: "single-column",

        primaryColor: "#315E90",

        secondaryColor: "#EAF1FA",

        cssClass: "resume-graduate",

        stylesheet: "/resume/templates/graduate.css",

        atsFriendly: true,

        sections: [
            "summary",
            "education",
            "skills",
            "projects",
            "experience",
            "certifications",
            "achievements"
        ]
    }

];


// ========================================
// GET ALL TEMPLATES
// ========================================

function getResumeTemplates() {

    return RESUME_TEMPLATES;

}


// ========================================
// GET TEMPLATE BY ID
// ========================================

function getResumeTemplateById(templateId) {

    return RESUME_TEMPLATES.find(
        template => template.id === templateId
    ) || null;

}


// ========================================
// FILTER TEMPLATES BY CATEGORY
// ========================================

function filterResumeTemplates(category = "All") {

    if (category === "All") {

        return RESUME_TEMPLATES;

    }

    return RESUME_TEMPLATES.filter(
        template => template.category === category
    );

}


// ========================================
// EXPOSE TEMPLATE REGISTRY
// ========================================

window.ResumeTemplateRegistry = {

    getAll: getResumeTemplates,

    getById: getResumeTemplateById,

    filter: filterResumeTemplates

};
