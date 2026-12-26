
const PDFDocument = require("pdfkit");

// Clean Markdown Formatting

function cleanText(text) {

    return text
        .replace(/^#{1,6}\s+/, "")
        .replace(/\*\*/g, "")
        .replace(/__/g, "")
        .replace(/₹/g, "INR ")
        .trim();

}

// Convert Markdown Table Row into Cells

function parseTableRow(line) {

    return line.trim()
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split("|")
        .map(cell => cleanText(cell));

}

// Identify Markdown Table Separator

function isSeparator(line) {

    return /^\s*\|?[\s:|-]+\|?\s*$/.test(line)
        && line.includes("-");

}

// ========================================
// PROFESSIONAL TABLE RENDERER
// ========================================

function drawTable(doc, rows) {

    if (rows.length === 0) return;

    const startX = 50;

    const tableWidth = doc.page.width - 100;

    const columnCount = rows[0].length;

    const padding = 9;

    const fontSize = 10;

    // Allocate More Space to First Column

    const firstColumnWidth =
        columnCount === 1
            ? tableWidth
            : tableWidth * (columnCount === 2 ? 0.65 : 0.40);

    const otherColumnWidth =
        columnCount > 1
            ? (tableWidth - firstColumnWidth)
                / (columnCount - 1)
            : 0;

    const columnWidths = Array.from(
        { length: columnCount },
        (_, index) =>
            index === 0
                ? firstColumnWidth
                : otherColumnWidth
    );

    function getRowHeight(row, isHeader) {

        doc.font(
            isHeader ? "Helvetica-Bold" : "Helvetica"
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

        return Math.max(30, ...heights.map(
            height => height + padding * 2
        ));

    }

    function renderRow(row, isHeader, index) {

        const rowHeight = getRowHeight(row, isHeader);

        const y = doc.y;

        let x = startX;

        const isTotal = /^total\b/i.test(row[0] || "");

        const background = isHeader
            ? "#192E32"
            : isTotal
                ? "#B9E4CF"
                : index % 2 === 0
                    ? "#F4F0E7"
                    : "#FFFFFF";

        columnWidths.forEach((width, cellIndex) => {

            // Draw Cell Background and Border

            doc.rect(x, y, width, rowHeight)
                .fillAndStroke(background, "#DFDED5");

            // Draw Cell Text

            doc.font(
                isHeader || isTotal
                    ? "Helvetica-Bold"
                    : "Helvetica"
            )
                .fontSize(fontSize)
                .fillColor(
                    isHeader ? "#FFFFFF" : "#192E32"
                )
                .text(
                    row[cellIndex] || "",
                    x + padding,
                    y + padding,
                    {
                        width: width - padding * 2,
                        lineGap: 2,
                        align: cellIndex === 0
                            ? "left"
                            : "center"
                    }
                );

            x += width;

        });

        doc.x = startX;

        doc.y = y + rowHeight;

    }

    const header = rows[0];

    const headerHeight = getRowHeight(header, true);

    const pageBottom = () =>
        doc.page.height - doc.page.margins.bottom;

    doc.moveDown(0.5);

    // Keep Header and First Row Together

    const firstRowHeight = rows.length > 1
        ? getRowHeight(rows[1], false)
        : 0;

    if (
        doc.y + headerHeight + firstRowHeight
        > pageBottom()
    ) {

        doc.addPage();

    }

    // Draw Table Header

    renderRow(header, true, 0);

    // Draw Table Body

    for (let i = 1; i < rows.length; i++) {

        const rowHeight = getRowHeight(rows[i], false);

        // Repeat Header on New Page

        if (doc.y + rowHeight > pageBottom()) {

            doc.addPage();

            renderRow(header, true, 0);

        }

        // Reject Oversized Rows Instead of Clipping

        if (doc.y + rowHeight > pageBottom()) {

            throw new Error(
                "A table row is too large for one PDF page."
            );

        }

        renderRow(rows[i], false, i);

    }

    doc.moveDown();

}

// ========================================
// GENERATE PROPOSAL PDF
// ========================================

function generateProposalPDF(title, proposal) {

    return new Promise((resolve, reject) => {

        const doc = new PDFDocument({

            size: "A4",

            margin: 50,

            bufferPages: true,

            info: {
                Title: title,
                Creator: "WorkMantra"
            }

        });

        const chunks = [];

        doc.on("data", chunk => chunks.push(chunk));

        doc.on("end", () => {

            resolve(Buffer.concat(chunks));

        });

        doc.on("error", reject);

        // WorkMantra Branding

        doc.font("Helvetica-Bold")
            .fontSize(24)
            .fillColor("#192E32")
            .text("WorkMantra");

        doc.font("Helvetica")
            .fontSize(10)
            .fillColor("#688075")
            .text("PROPOSAL STUDIO");

        doc.moveDown();

        // Header Divider

        doc.moveTo(50, doc.y)
            .lineTo(doc.page.width - 50, doc.y)
            .strokeColor("#B9E4CF")
            .lineWidth(2)
            .stroke();

        doc.moveDown();

        // Proposal Title

        doc.font("Helvetica-Bold")
            .fontSize(22)
            .fillColor("#192E32")
            .text(cleanText(title));

        doc.moveDown();

        const lines = proposal.split(/\r?\n/);

        let i = 0;

        while (i < lines.length) {

            const original = lines[i].trim();

            // Detect Markdown Tables

            if (
                original.startsWith("|") &&
                original.endsWith("|")
            ) {

                const rows = [];

                while (
                    i < lines.length &&
                    lines[i].trim().startsWith("|") &&
                    lines[i].trim().endsWith("|")
                ) {

                    if (!isSeparator(lines[i])) {

                        rows.push(
                            parseTableRow(lines[i])
                        );

                    }

                    i++;

                }

                if (rows.length > 0) {

                    drawTable(doc, rows);

                }

                continue;

            }

            const text = cleanText(original);

            // Empty Lines

            if (!text) {

                doc.moveDown(0.4);

                i++;

                continue;

            }

            // Detect Section Headings

            const isHeading =
                /^#{1,6}\s/.test(original) ||
                /^\*\*[^*]+\*\*$/.test(original) ||
                /^\d+\.\s.{1,70}$/.test(text);

            if (isHeading) {

                if (doc.y > doc.page.height - 120) {

                    doc.addPage();

                }

                doc.moveDown(0.5);

                doc.font("Helvetica-Bold")
                    .fontSize(13)
                    .fillColor("#192E32")
                    .text(text);

                doc.moveDown(0.3);

            }

            // Bullet Points

            else if (/^[-*]\s/.test(text)) {

                doc.font("Helvetica")
                    .fontSize(11)
                    .fillColor("#333333")
                    .text(
                        "• " + text.replace(/^[-*]\s/, ""),
                        {
                            indent: 10,
                            lineGap: 4
                        }
                    );

            }

            // Normal Paragraphs

            else {

                doc.font("Helvetica")
                    .fontSize(11)
                    .fillColor("#333333")
                    .text(text, {
                        lineGap: 4
                    });

            }

            i++;

        }

        // Add Page Numbers

        const range = doc.bufferedPageRange();

        for (
            let page = range.start;
            page < range.start + range.count;
            page++
        ) {

            doc.switchToPage(page);

            const bottomMargin = doc.page.margins.bottom;

            doc.page.margins.bottom = 0;

            doc.font("Helvetica")
                .fontSize(9)
                .fillColor("#688075")
                .text(
                    `Generated with WorkMantra | Page ${page - range.start + 1} of ${range.count}`,
                    50,
                    doc.page.height - 30,
                    {
                        width: doc.page.width - 100,
                        align: "center",
                        lineBreak: false
                    }
                );

            doc.page.margins.bottom = bottomMargin;

        }

        doc.end();

    });

}

module.exports = generateProposalPDF;
