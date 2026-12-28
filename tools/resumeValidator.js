
/* ========================================
   WORKMANTRA - RESUME VALIDATION ENGINE
   MODULE 4 - RESUME STUDIO
   ======================================== */

"use strict";


// ========================================
// 01. SUPPORTED RESUME TEMPLATES
// ========================================

const VALID_TEMPLATES = new Set([
    "modern",
    "classic",
    "executive",
    "creative",
    "minimal",
    "graduate"
]);


// ========================================
// 02. VALIDATION LIMITS
// ========================================

const LIMITS = {
    name: 100,
    role: 150,
    email: 200,
    phone: 30,
    location: 150,
    portfolio: 500,
    summary: 2000,

    skill: 100,
    certification: 200,
    achievement: 300,

    entryField: 200,
    description: 2000,

    maxExperience: 20,
    maxEducation: 15,
    maxProjects: 20,
    maxSkills: 50,
    maxCertifications: 30,
    maxAchievements: 30
};


// ========================================
// 03. OBJECT VALIDATION
// ========================================

function isObject(value) {

    return value !== null &&
        typeof value === "object" &&
        !Array.isArray(value);

}


// ========================================
// 04. NORMALIZE TEXT
// ========================================

function normalizeText(value, multiline = false) {

    if (typeof value !== "string") {
        return "";
    }

    const text = value
        .replace(/\r\n?/g, "\n")
        .trim();

    if (multiline) {
        return text;
    }

    return text.replace(/\s+/g, " ");

}


// ========================================
// 05. ADD VALIDATION ERROR
// ========================================

function addError(errors, field, message) {

    errors.push({
        field,
        message
    });

}


// ========================================
// 06. VALIDATE TEXT FIELD
// ========================================

function validateText(
    value,
    field,
    maxLength,
    errors,
    required = false,
    multiline = false
) {

    if (
        value !== undefined &&
        value !== null &&
        typeof value !== "string"
    ) {

        addError(
            errors,
            field,
            "Value must be text."
        );

        return "";

    }

    const text = normalizeText(
        value,
        multiline
    );

    if (required && !text) {

        addError(
            errors,
            field,
            "This field is required."
        );

    }

    if (text.length > maxLength) {

        addError(
            errors,
            field,
            `Maximum ${maxLength} characters allowed.`
        );

    }

    return text;

}


// ========================================
// 07. EMAIL VALIDATION
// ========================================

function isValidEmail(email) {

    if (!email) return true;

    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        .test(email);

}


// ========================================
// 08. PHONE VALIDATION
// ========================================

function isValidPhone(phone) {

    if (!phone) return true;

    const validCharacters =
        /^\+?[\d\s().-]+$/.test(phone);

    const digits =
        phone.replace(/\D/g, "");

    return validCharacters &&
        digits.length >= 7 &&
        digits.length <= 15;

}


// ========================================
// 09. PORTFOLIO URL VALIDATION
// ========================================

function isValidURL(value) {

    if (!value) return true;

    try {

        const url = new URL(value);

        return (
            url.protocol === "https:" ||
            url.protocol === "http:"
        ) &&
        Boolean(url.hostname) &&
        !url.username &&
        !url.password;

    } catch {

        return false;

    }

}


// ========================================
// 10. VALIDATE PERSONAL INFORMATION
// ========================================

function validatePersonalInfo(input, errors) {

    if (!isObject(input)) {

        addError(
            errors,
            "personalInfo",
            "Personal information is required."
        );

        input = {};

    }

    const info = {

        name: validateText(
            input.name,
            "personalInfo.name",
            LIMITS.name,
            errors,
            true
        ),

        role: validateText(
            input.role,
            "personalInfo.role",
            LIMITS.role,
            errors
        ),

        email: validateText(
            input.email,
            "personalInfo.email",
            LIMITS.email,
            errors
        ),

        phone: validateText(
            input.phone,
            "personalInfo.phone",
            LIMITS.phone,
            errors
        ),

        location: validateText(
            input.location,
            "personalInfo.location",
            LIMITS.location,
            errors
        ),

        portfolio: validateText(
            input.portfolio,
            "personalInfo.portfolio",
            LIMITS.portfolio,
            errors
        )

    };

    if (!isValidEmail(info.email)) {

        addError(
            errors,
            "personalInfo.email",
            "Enter a valid email address."
        );

    }

    if (!isValidPhone(info.phone)) {

        addError(
            errors,
            "personalInfo.phone",
            "Enter a valid phone number."
        );

    }

    if (!isValidURL(info.portfolio)) {

        addError(
            errors,
            "personalInfo.portfolio",
            "Enter a valid HTTP or HTTPS URL."
        );

    }

    return info;

}


// ========================================
// 11. VALIDATE TAG LISTS
// ========================================

function validateTags(
    input,
    field,
    maxItems,
    maxLength,
    errors
) {

    if (input === undefined) return [];

    if (!Array.isArray(input)) {

        addError(
            errors,
            field,
            "Value must be an array."
        );

        return [];

    }

    if (input.length > maxItems) {

        addError(
            errors,
            field,
            `Maximum ${maxItems} items allowed.`
        );

    }

    const result = [];
    const seen = new Set();

    input.slice(0, maxItems)
        .forEach((item, index) => {

            const value = validateText(
                item,
                `${field}[${index}]`,
                maxLength,
                errors
            );

            if (!value) return;

            const key = value.toLowerCase();

            if (!seen.has(key)) {

                seen.add(key);
                result.push(value);

            }

        });

    return result;

}


// ========================================
// 12. VALIDATE DYNAMIC ENTRIES
// ========================================

function validateEntries(
    input,
    section,
    fields,
    maxItems,
    errors
) {

    if (input === undefined) return [];

    if (!Array.isArray(input)) {

        addError(
            errors,
            section,
            "Value must be an array."
        );

        return [];

    }

    if (input.length > maxItems) {

        addError(
            errors,
            section,
            `Maximum ${maxItems} entries allowed.`
        );

    }

    const result = [];

    input.slice(0, maxItems)
        .forEach((item, index) => {

            const path = `${section}[${index}]`;

            if (!isObject(item)) {

                addError(
                    errors,
                    path,
                    "Invalid entry."
                );

                return;

            }

            const entry = {};

            fields.forEach(field => {

                const multiline =
                    field === "description";

                entry[field] = validateText(
                    item[field],
                    `${path}.${field}`,
                    multiline
                        ? LIMITS.description
                        : LIMITS.entryField,
                    errors,
                    false,
                    multiline
                );

            });

            // Ignore completely empty entries.

            if (!Object.values(entry).some(Boolean)) {
                return;
            }

            // Validate partially completed entries.

            if (section === "experience") {

                if (!entry.role) {

                    addError(
                        errors,
                        `${path}.role`,
                        "Job title is required."
                    );

                }

                if (!entry.company) {

                    addError(
                        errors,
                        `${path}.company`,
                        "Company name is required."
                    );

                }

            }

            if (section === "education") {

                if (!entry.degree) {

                    addError(
                        errors,
                        `${path}.degree`,
                        "Qualification is required."
                    );

                }

                if (!entry.institution) {

                    addError(
                        errors,
                        `${path}.institution`,
                        "Institution is required."
                    );

                }

            }

            if (
                section === "projects" &&
                !entry.name
            ) {

                addError(
                    errors,
                    `${path}.name`,
                    "Project name is required."
                );

            }

            result.push(entry);

        });

    return result;

}


// ========================================
// 13. MAIN RESUME VALIDATOR
// ========================================

function validateResume(input) {

    const errors = [];

    if (!isObject(input)) {

        return {

            success: false,

            errors: [{
                field: "resume",
                message: "Invalid resume request."
            }]

        };

    }

    const templateId = normalizeText(
        input.templateId
    );

    if (!VALID_TEMPLATES.has(templateId)) {

        addError(
            errors,
            "templateId",
            "Select a valid resume template."
        );

    }

    const data = {

        templateId,

        personalInfo: validatePersonalInfo(
            input.personalInfo,
            errors
        ),

        summary: validateText(
            input.summary,
            "summary",
            LIMITS.summary,
            errors,
            false,
            true
        ),

        experience: validateEntries(
            input.experience,
            "experience",
            [
                "role",
                "company",
                "duration",
                "description"
            ],
            LIMITS.maxExperience,
            errors
        ),

        education: validateEntries(
            input.education,
            "education",
            [
                "degree",
                "institution",
                "duration"
            ],
            LIMITS.maxEducation,
            errors
        ),

        projects: validateEntries(
            input.projects,
            "projects",
            [
                "name",
                "description"
            ],
            LIMITS.maxProjects,
            errors
        ),

        skills: validateTags(
            input.skills,
            "skills",
            LIMITS.maxSkills,
            LIMITS.skill,
            errors
        ),

        certifications: validateTags(
            input.certifications,
            "certifications",
            LIMITS.maxCertifications,
            LIMITS.certification,
            errors
        ),

        achievements: validateTags(
            input.achievements,
            "achievements",
            LIMITS.maxAchievements,
            LIMITS.achievement,
            errors
        )

    };

    if (errors.length > 0) {

        return {
            success: false,
            errors
        };

    }

    return {
        success: true,
        data
    };

}


// ========================================
// 14. EXPORT VALIDATOR
// ========================================

module.exports = {
    validateResume
};
