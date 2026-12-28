
// ========================================
// WORKMANTRA SMART PRICING ENGINE
// ========================================


// ========================================
// SERVICE COMPLEXITY WEIGHTS
// ========================================

const SERVICE_WEIGHTS = [

    { pattern: /ui\/ux|ui design|ux design/i, weight: 10 },

    { pattern: /frontend|front-end/i, weight: 20 },

    { pattern: /backend|back-end|api/i, weight: 25 },

    { pattern: /database/i, weight: 10 },

    { pattern: /appointment/i, weight: 8 },

    { pattern: /billing|payment/i, weight: 10 },

    { pattern: /testing|quality assurance|qa\b/i, weight: 7 },

    { pattern: /deployment|hosting/i, weight: 5 },

    { pattern: /requirement|analysis/i, weight: 5 },

    { pattern: /authentication|authorization/i, weight: 10 },

    { pattern: /integration/i, weight: 12 },

    { pattern: /maintenance|support/i, weight: 8 },

    { pattern: /documentation|training/i, weight: 5 }

];


// ========================================
// PARSE PROJECT BUDGET
// ========================================

function parseBudget(budget) {

    if (typeof budget !== "string") {

        return null;

    }

    const text = budget.trim();

    // Supported currencies: INR, USD, EUR, GBP

    const match = text.match(
        /^(INR|USD|EUR|GBP|₹|\$|€|£)?\s*(\d[\d,]*(?:\.\d{1,2})?)\s*(INR|USD|EUR|GBP)?$/i
    );

    if (!match) {

        return null;

    }

    const currencyMap = {

        "₹": "INR",

        "$": "USD",

        "€": "EUR",

        "£": "GBP"

    };

    const prefix = match[1]?.toUpperCase();

    const suffix = match[3]?.toUpperCase();

    const prefixCurrency =
        currencyMap[prefix] || prefix;

    if (
        prefixCurrency &&
        suffix &&
        prefixCurrency !== suffix
    ) {

        return null;

    }

    const currency =
        prefixCurrency || suffix;

    // Do not assume a missing currency

    if (!currency) {

        return null;

    }

    const numberText = match[2];

    // Validate comma grouping

    const validNumber =
        /^\d+(?:\.\d{1,2})?$/.test(numberText) ||
        /^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$/.test(numberText) ||
        /^\d{1,2}(?:,\d{2})*,\d{3}(?:\.\d{1,2})?$/.test(numberText);

    if (!validNumber) {

        return null;

    }

    const [whole, fraction = ""] =
        numberText.replace(/,/g, "").split(".");

    // Calculate using integer minor units
    // to avoid floating-point rounding errors

    const minorUnits =
        BigInt(whole) * 100n +
        BigInt(fraction.padEnd(2, "0"));

    if (
        minorUnits <= 0n ||
        minorUnits > BigInt(Number.MAX_SAFE_INTEGER)
    ) {

        return null;

    }

    return {

        currency,

        minorUnits

    };

}


// ========================================
// EXTRACT SERVICES FROM PROJECT SCOPE
// ========================================

function extractServices(scope) {

    if (
        typeof scope !== "string" ||
        !scope.trim() ||
        /^to be discussed$/i.test(scope.trim())
    ) {

        return [];

    }

    const services = scope

        .split(/[,;\r\n]+/)

        .map(item => item.trim())

        .filter(Boolean);

    // Remove duplicate services

    const unique = new Map();

    for (const service of services) {

        const key = service.toLowerCase();

        if (!unique.has(key)) {

            unique.set(key, service);

        }

    }

    return [...unique.values()];

}


// ========================================
// IDENTIFY SERVICE WEIGHT
// ========================================

function getServiceWeight(service) {

    const matches = SERVICE_WEIGHTS.filter(
        item => item.pattern.test(service)
    );

    if (!matches.length) {

        // Default weight for custom services

        return 10;

    }

    return Math.max(
        ...matches.map(item => item.weight)
    );

}


// ========================================
// FORMAT CURRENCY
// ========================================

function formatCurrency(minorUnits, currency) {

    const locale =
        currency === "INR"
            ? "en-IN"
            : "en-US";

    const whole = minorUnits / 100n;

    const fraction = minorUnits % 100n;

    const formatted = whole.toLocaleString(locale);

    const decimals = fraction === 0n

        ? ""

        : "." + fraction.toString().padStart(2, "0");

    return `${currency} ${formatted}${decimals}`;

}


// ========================================
// ALLOCATE EXACT INTEGER TOTAL
// ========================================

function allocateTotal(total, weights) {

    const totalWeight = weights.reduce(
        (sum, weight) => sum + BigInt(weight),
        0n
    );

    const allocations = weights.map(
        (weight, index) => {

            const numerator =
                total * BigInt(weight);

            return {

                index,

                amount: numerator / totalWeight,

                remainder: numerator % totalWeight

            };

        }
    );

    const allocated = allocations.reduce(
        (sum, item) => sum + item.amount,
        0n
    );

    let remaining = total - allocated;

    // Distribute rounding differences fairly

    const sorted = [...allocations].sort(
        (a, b) => {

            if (a.remainder === b.remainder) {

                return a.index - b.index;

            }

            return a.remainder > b.remainder
                ? -1
                : 1;

        }
    );

    for (const item of sorted) {

        if (remaining === 0n) break;

        item.amount += 1n;

        remaining -= 1n;

    }

    return allocations.map(
        item => item.amount
    );

}


// ========================================
// CALCULATE PROJECT PRICING
// ========================================

function calculateProjectPricing(scope, budget) {

    const parsedBudget = parseBudget(budget);

    const services = extractServices(scope);

    if (!parsedBudget) {

        return {

            success: false,

            message:
                "Enter a valid budget with an explicit currency."

        };

    }

    if (!services.length) {

        return {

            success: false,

            message:
                "Project scope is required for detailed pricing."

        };

    }

    const { currency, minorUnits } = parsedBudget;

    const weights = services.map(
        service => getServiceWeight(service)
    );

    // Allocate exact monetary amounts

    const amounts = allocateTotal(
        minorUnits,
        weights
    );

    // Allocate percentages to exactly 100.00%

    const percentages = allocateTotal(
        10000n,
        weights
    );

    const items = services.map(
        (service, index) => ({

            service,

            weight: weights[index],

            percentage:
                (Number(percentages[index]) / 100)
                    .toFixed(2),

            amountMinorUnits:
                amounts[index].toString(),

            formattedAmount:
                formatCurrency(
                    amounts[index],
                    currency
                )

        })
    );

    // Verify total calculation

    const calculatedTotal = amounts.reduce(
        (sum, amount) => sum + amount,
        0n
    );

    if (calculatedTotal !== minorUnits) {

        throw new Error(
            "Project pricing calculation mismatch."
        );

    }

    return {

        success: true,

        currency,

        items,

        totalPercentage: "100.00",

        totalBudget:
            formatCurrency(minorUnits, currency),

        totalMinorUnits:
            minorUnits.toString(),

        estimated: true

    };

}


// ========================================
// EXPORT PRICING ENGINE
// ========================================

module.exports = {

    calculateProjectPricing

};
