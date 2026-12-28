
const PDFDocument = require("pdfkit");

// ========================================
// WORKMANTRA PDF DESIGN CONFIGURATION
// ========================================

const COLORS = {
    primary: "#192E32",
    accent: "#B9E4CF",
    paper: "#F4F0E7",
    border: "#DFDED5",
    text: "#333333",
    muted: "#688075",
    white: "#FFFFFF"
};

const MARGIN = 50;

// ========================================
// CLEAN MARKDOWN FORMATTING
// ========================================

function cleanText(text) {

    return String(text ?? "")

        // Remove Markdown headings
        .replace(/^#{1,6}\s+/, "")

        // Remove bold formatting
        .replace(/\*\*/g, "")
        .replace(/__/g, "")

        // Remove Markdown escape characters
        .replace(/\\([\\`*_{}\[\]()#+\-.!|<>])/g, "$1")

        // Support INR currency in Helvetica
        .replace(/₹\s*/g, "INR ")

        .trim();

}

// ========================================
// TABLE UTILITIES
// ========================================

function parseTableRow(line) {

    return line.trim()
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split(/(?<!\\)\|/)
        .map(cell => cleanText(cell));

}

function isSeparator(line) {

    const cells = parseTableRow(line);

    return cells.length > 0 &&
        cells.every(cell => /^:?-{3,}:?$/.test(cell));

}

function isTableRow(line) {

    const text = line.trim();

    return text.startsWith("|") &&
        text.endsWith("|");

}

function isDivider(line) {

    return /^(?:-{3,}|\*{3,}|_{3,})$/.test(
        line.trim()
    );

}

// ========================================
// PAGE LAYOUT UTILITIES
// ========================================

function pageBottom(doc) {

    return doc.page.height -
        doc.page.margins.bottom;

}

function contentWidth(doc) {

    return doc.page.width - MARGIN * 2;

}

function ensureSpace(doc, requiredHeight) {

    if (doc.y + requiredHeight > pageBottom(doc)) {

        doc.addPage();

    }

}

function drawDivider(doc) {

    ensureSpace(doc, 16);

    const y = doc.y + 4;

    doc.save();

    doc.moveTo(MARGIN, y)
        .lineTo(doc.page.width - MARGIN, y)
        .strokeColor(COLORS.border)
        .lineWidth(1)
        .stroke();

    doc.restore();

    doc.y = y + 8;
    doc.x = MARGIN;

}

// ========================================
// PROFESSIONAL TABLE RENDERER
// ========================================

function drawTable(doc, rows) {

    if (!rows.length) return;

    const startX = MARGIN;
    const tableWidth = contentWidth(doc);
    const columnCount = rows[0].length;

    const padding = 9;
    const fontSize = 10;

    if (rows.some(row => row.length !== columnCount)) {

        throw new Error(
            "Inconsistent PDF table column count."
        );

    }

    const firstColumnWidth =
        columnCount === 1
            ? tableWidth
            : tableWidth *
                (columnCount === 2 ? 0.65 : 0.40);

    const otherColumnWidth =
        columnCount > 1
            ? (tableWidth - firstColumnWidth) /
                (columnCount - 1)
            : 0;

    const columnWidths = Array.from(

        { length: columnCount },

        (_, index) =>
            index === 0
                ? firstColumnWidth
                : otherColumnWidth

    );

    function isTotalRow(row) {

        return /^total\b/i.test(row[0] || "");

    }

    function getRowHeight(row, isHeader) {

        const bold = isHeader || isTotalRow(row);

        doc.font(
            bold ? "Helvetica-Bold" : "Helvetica"
        ).fontSize(fontSize);

        const heights = columnWidths.map(

            (width, index) => {

                return doc.heightOfString(

                    row[index] || "",

                    {
                        width: width - padding * 2,
                        lineGap: 2
                    }

                );

            }

        );

        return Math.max(

            30,

            ...heights.map(
                height => height + padding * 2
            )

        );

    }

    function renderRow(row, isHeader, index) {

        const rowHeight = getRowHeight(
            row,
            isHeader
        );

        const y = doc.y;

        let x = startX;

        const isTotal = isTotalRow(row);

        const background = isHeader

            ? COLORS.primary

            : isTotal

                ? COLORS.accent

                : index % 2 === 0

                    ? COLORS.paper

                    : COLORS.white;

        columnWidths.forEach(

            (width, cellIndex) => {

                doc.rect(x, y, width, rowHeight)

                    .fillAndStroke(
                        background,
                        COLORS.border
                    );

                doc.font(

                    isHeader || isTotal
                        ? "Helvetica-Bold"
                        : "Helvetica"

                )

                    .fontSize(fontSize)

                    .fillColor(

                        isHeader
                            ? COLORS.white
                            : COLORS.primary

                    )

                    .text(

                        row[cellIndex] || "",

                        x + padding,

                        y + padding,

                        {

                            width:
                                width - padding * 2,

                            lineGap: 2,

                            align:
                                cellIndex === 0
                                    ? "left"
                                    : "center"

                        }

                    );

                x += width;

            }

        );

        doc.x = startX;

        doc.y = y + rowHeight;

    }

    const header = rows[0];

    const headerHeight = getRowHeight(
        header,
        true
    );

    const firstRowHeight = rows.length > 1

        ? getRowHeight(rows[1], false)

        : 0;

    const availableHeight =
        pageBottom(doc) - doc.page.margins.top;

    if (
        headerHeight + firstRowHeight >
        availableHeight
    ) {

        throw new Error(
            "Table header and first row are too large."
        );

    }

    ensureSpace(
        doc,
        headerHeight + firstRowHeight + 6
    );

    doc.y += 6;

    renderRow(header, true, 0);

    for (let i = 1; i < rows.length; i++) {

        const rowHeight = getRowHeight(
            rows[i],
            false
        );

        if (
            headerHeight + rowHeight >
            availableHeight
        ) {

            throw new Error(
                "A table row is too large for one PDF page."
            );

        }

        if (doc.y + rowHeight > pageBottom(doc)) {

            doc.addPage();

            renderRow(header, true, 0);

        }

        renderRow(rows[i], false, i);

    }

    doc.y += 12;
    doc.x = MARGIN;

}

// ========================================
// RENDER SECTION HEADING
// ========================================

function drawHeading(doc, text, nextHeight = 35) {

    doc.font("Helvetica-Bold")
        .fontSize(13);

    const headingHeight = doc.heightOfString(

        text,

        {
            width: contentWidth(doc)
        }

    );

    ensureSpace(
        doc,
        headingHeight + nextHeight + 16
    );

    doc.y += 8;

    doc.fillColor(COLORS.primary)

        .text(text, MARGIN, doc.y, {

            width: contentWidth(doc)

        });

    doc.y += 5;

}

// ========================================
// RENDER PARAGRAPH
// ========================================

function drawParagraph(doc, text) {

    doc.font("Helvetica")
        .fontSize(11)
        .fillColor(COLORS.text)

        .text(text, MARGIN, doc.y, {

            width: contentWidth(doc),

            lineGap: 3

        });

    doc.y += 5;

}

// ========================================
// RENDER BULLET AND NUMBERED LISTS
// ========================================

function drawList(doc, items) {

    doc.font("Helvetica")
        .fontSize(11);

    const options = {

        width: contentWidth(doc) - 12,

        lineGap: 3

    };

    const heights = items.map(item =>

        doc.heightOfString(item, options) + 3

    );

    const totalHeight = heights.reduce(
        (sum, height) => sum + height,
        0
    );

    const fullPageHeight =
        pageBottom(doc) - doc.page.margins.top;

    // Keep shorter lists together when possible

    if (totalHeight <= fullPageHeight * 0.45) {

        ensureSpace(doc, totalHeight);

    }

    items.forEach((item, index) => {

        // Avoid leaving a single final bullet
        // on the next page when possible

        const requiredHeight =
            index === items.length - 2

                ? heights[index] +
                    heights[index + 1]

                : heights[index];

        if (requiredHeight <= fullPageHeight) {

            ensureSpace(doc, requiredHeight);

        }

        doc.font("Helvetica")
            .fontSize(11)
            .fillColor(COLORS.text)

            .text(item, MARGIN + 12, doc.y, options);

        doc.y += 3;

    });

    doc.y += 4;
    doc.x = MARGIN;

}

// ========================================
// GENERATE PROPOSAL PDF
// ========================================

function generateProposalPDF(title, proposal) {

    return new Promise((resolve, reject) => {

        try {

            if (
                typeof proposal !== "string" ||
                !proposal.trim()
            ) {

                throw new Error(
                    "Proposal content is required."
                );

            }

            const lines = proposal.split(/\r?\n/);

            // Prefer the actual proposal title.
            // This also preserves manually edited titles.

            const firstContentIndex =
                lines.findIndex(line => line.trim());

            const firstLine =
                lines[firstContentIndex]?.trim() || "";

            const hasMainHeading =
                /^#\s+/.test(firstLine);

            const documentTitle = hasMainHeading

                ? cleanText(firstLine)

                : cleanText(title || "Business Proposal");

            const doc = new PDFDocument({

                size: "A4",

                margin: MARGIN,

                bufferPages: true,

                info: {

                    Title: documentTitle,

                    Creator: "WorkMantra"

                }

            });

            const chunks = [];

            doc.on("data", chunk => chunks.push(chunk));

            doc.on("end", () => {

                resolve(Buffer.concat(chunks));

            });

            doc.on("error", reject);

            // ========================================
            // WORKMANTRA BRANDING
            // ========================================

            doc.font("Helvetica-Bold")
                .fontSize(24)
                .fillColor(COLORS.primary)
                .text("WorkMantra");

            doc.font("Helvetica")
                .fontSize(10)
                .fillColor(COLORS.muted)
                .text("PROPOSAL STUDIO");

            doc.y += 10;

            doc.moveTo(MARGIN, doc.y)
                .lineTo(
                    doc.page.width - MARGIN,
                    doc.y
                )
                .strokeColor(COLORS.accent)
                .lineWidth(2)
                .stroke();

            doc.y += 15;

            // Display proposal title only once

            doc.font("Helvetica-Bold")
                .fontSize(22)
                .fillColor(COLORS.primary)
                .text(documentTitle);

            doc.y += 10;

            let i = 0;

            // ========================================
            // RENDER PROPOSAL CONTENT
            // ========================================

            while (i < lines.length) {

                const original = lines[i].trim();

                // Skip main heading already rendered

                if (
                    hasMainHeading &&
                    i === firstContentIndex
                ) {

                    i++;
                    continue;

                }

                // Empty lines

                if (!original) {

                    doc.y += 3;

                    i++;
                    continue;

                }

                // Horizontal divider

                if (isDivider(original)) {

                    drawDivider(doc);

                    i++;
                    continue;

                }

                // Markdown tables

                if (isTableRow(original)) {

                    const rows = [];

                    while (
                        i < lines.length &&
                        isTableRow(lines[i])
                    ) {

                        if (!isSeparator(lines[i])) {

                            rows.push(
                                parseTableRow(lines[i])
                            );

                        }

                        i++;

                    }

                    drawTable(doc, rows);

                    continue;

                }

                // Section headings

                const isHeading =

                    /^#{1,6}\s/.test(original) ||

                    /^\*\*[^*]+\*\*$/.test(original);

                if (isHeading) {

                    const nextIndex = lines.findIndex(
                        (line, index) =>
                            index > i && line.trim()
                    );

                    let nextHeight = 35;

                    if (nextIndex !== -1) {

                        const nextLine =
                            lines[nextIndex].trim();

                        if (isTableRow(nextLine)) {

                            nextHeight = 85;

                        } else {

                            doc.font("Helvetica")
                                .fontSize(11);

                            nextHeight = Math.min(

                                80,

                                doc.heightOfString(
                                    cleanText(nextLine),
                                    {
                                        width:
                                            contentWidth(doc),

                                        lineGap: 3
                                    }
                                ) + 10

                            );

                        }

                    }

                    drawHeading(
                        doc,
                        cleanText(original),
                        nextHeight
                    );

                    i++;
                    continue;

                }

                // Bullet points and numbered lists

                if (/^(?:[-*]|\d+\.)\s+/.test(original)) {

                    const items = [];

                    while (

                        i < lines.length &&

                        /^(?:[-*]|\d+\.)\s+/.test(
                            lines[i].trim()
                        )

                    ) {

                        const item = cleanText(lines[i]);

                        items.push(

                            item.replace(
                                /^[-*]\s+/,
                                "• "
                            )

                        );

                        i++;

                    }

                    drawList(doc, items);

                    continue;

                }

                // Normal paragraph

                drawParagraph(
                    doc,
                    cleanText(original)
                );

                i++;

            }

            // ========================================
            // FOOTER AND PAGE NUMBERS
            // ========================================

            const range = doc.bufferedPageRange();

            for (

                let page = range.start;

                page < range.start + range.count;

                page++

            ) {

                doc.switchToPage(page);

                const bottomMargin =
                    doc.page.margins.bottom;

                doc.page.margins.bottom = 0;

                const footerY =
                    doc.page.height - 30;

                doc.moveTo(MARGIN, footerY - 8)

                    .lineTo(
                        doc.page.width - MARGIN,
                        footerY - 8
                    )

                    .strokeColor(COLORS.border)

                    .lineWidth(0.5)

                    .stroke();

                doc.font("Helvetica")
                    .fontSize(9)
                    .fillColor(COLORS.muted)

                    .text(

                        `Generated with WorkMantra | Page ${page - range.start + 1} of ${range.count}`,

                        MARGIN,

                        footerY,

                        {

                            width: contentWidth(doc),

                            align: "center",

                            lineBreak: false

                        }

                    );

                doc.page.margins.bottom =
                    bottomMargin;

            }

            doc.end();

        } catch (error) {

            reject(error);

        }

    });

}

module.exports = generateProposalPDF;
