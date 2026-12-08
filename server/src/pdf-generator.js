/**
 * Pure Node.js PDF 1.4 generator (zero external dependencies).
 * Produces clean, valid, multi-page downloadable PDF files containing
 * the purchased Dream CGI playbook, workbook, bundle manifest, and Google Flow prompts.
 */

function escapePdfText(str) {
  return String(str)
    .replace(/[^\x20-\x7E]/g, (ch) => {
      if (ch === "₹") return "INR ";
      if (ch === "—" || ch === "–") return "-";
      if (ch === "·") return "*";
      if (ch === "’" || ch === "‘") return "'";
      if (ch === "“" || ch === "”") return '"';
      return " ";
    })
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function wrapText(text, maxChars = 84) {
  const words = String(text || "").split(/\s+/).filter(Boolean);
  if (words.length === 0) return [""];
  const lines = [];
  let current = "";
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += " " + word;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function generateProductPdfBuffer(item, buyerEmail = "creator@dreamcgi.com", options = {}) {
  const pages = [];
  let commands = [];
  let y = 760;

  const pushPage = () => {
    pages.push(commands.join("\n"));
    commands = [];
    y = 760;
  };

  const ensureSpace = (needed = 24) => {
    if (y - needed < 60) {
      pushPage();
    }
  };

  const addLine = (text, { font = "F1", size = 11, leading = 16, x = 52 } = {}) => {
    ensureSpace(leading);
    commands.push(`BT /${font} ${size} Tf ${x} ${y} Td (${escapePdfText(text)}) Tj ET`);
    y -= leading;
  };

  const addParagraph = (text, opts = {}) => {
    const maxChars = opts.size >= 14 ? 58 : opts.font === "F3" ? 76 : 86;
    for (const line of wrapText(text, maxChars)) {
      addLine(line, opts);
    }
  };

  // Header Banner
  addLine("DREAM CGI STUDIO  |  WWW.DREAMCGI.COM", { font: "F2", size: 10, leading: 18 });
  addLine("--------------------------------------------------------------------------------", {
    font: "F3",
    size: 9,
    leading: 14,
  });
  y -= 6;

  addParagraph(item.title, { font: "F2", size: 18, leading: 24 });
  y -= 4;
  addParagraph(item.subtitle, { font: "F1", size: 11, leading: 16 });
  y -= 6;
  addParagraph(`Edition: ${item.format}  |  Licensed to: ${buyerEmail}`, { font: "F3", size: 9, leading: 15 });
  y -= 10;

  if (item.type === "bundle") {
    const childItems = Array.isArray(options.childItems) ? options.childItems : [];
    addLine("BUNDLE MANIFEST & INCLUDED STUDIO RELEASES", { font: "F2", size: 12, leading: 20 });
    if (childItems.length > 0) {
      for (const child of childItems) {
        addParagraph(`* ${child.title} (${child.format})`, { font: "F1", size: 10, leading: 15, x: 60 });
        y -= 2;
      }
    } else if (Array.isArray(item.deliverables) && item.deliverables.length > 0) {
      for (const d of item.deliverables) {
        addParagraph(`* ${d}`, { font: "F1", size: 10, leading: 15, x: 60 });
        y -= 2;
      }
    }
    y -= 8;
  }

  addLine("WHAT IS INCLUDED IN THIS STUDIO EDITION", { font: "F2", size: 12, leading: 20 });
  for (const bullet of item.highlights || []) {
    addParagraph(`- ${bullet}`, { font: "F1", size: 10, leading: 15, x: 60 });
    y -= 2;
  }

  if (Array.isArray(item.sampleChapters) && item.sampleChapters.length > 0) {
    y -= 8;
    addLine("DIRECTOR NOTES & PLAYBOOK EXCERPTS", { font: "F2", size: 12, leading: 20 });
    for (const ch of item.sampleChapters) {
      ensureSpace(70);
      addParagraph(`${ch.chapter} - ${ch.title}`, { font: "F2", size: 11, leading: 16 });
      addParagraph(ch.excerpt, { font: "F1", size: 10, leading: 15, x: 60 });
      addParagraph(`Key Takeaway: ${ch.keyTakeaway}`, { font: "F3", size: 9, leading: 14, x: 60 });
      y -= 8;
    }
  }

  const promptEntries = [];
  for (const entry of item.unlockedPrompts || []) {
    promptEntries.push(entry);
  }
  if (item.type === "bundle" && Array.isArray(options.childItems)) {
    for (const child of options.childItems) {
      for (const entry of child.unlockedPrompts || []) {
        promptEntries.push({
          ...entry,
          title: `[${child.title}] ${entry.title}`,
        });
      }
    }
  }

  if (promptEntries.length > 0) {
    y -= 8;
    addLine("UNLOCKED GOOGLE FLOW & CINEMA BLUEPRINTS", { font: "F2", size: 12, leading: 20 });
    y -= 4;

    for (const entry of promptEntries) {
      ensureSpace(90);
      addParagraph(entry.title, { font: "F2", size: 12, leading: 18 });
      addParagraph(`Camera / Spec: ${entry.lens}`, { font: "F3", size: 9, leading: 14, x: 60 });
      y -= 2;
      addParagraph(`Prompt: ${entry.prompt}`, { font: "F3", size: 9.5, leading: 14, x: 60 });
      y -= 2;
      addParagraph(`Director Notes: ${entry.flowNotes}`, { font: "F1", size: 10, leading: 15, x: 60 });
      y -= 12;
    }
  }

  y -= 8;
  ensureSpace(40);
  addLine("--------------------------------------------------------------------------------", {
    font: "F3",
    size: 9,
    leading: 14,
  });
  addLine("Dream CGI Independent Studio. Commercial Rights Included. https://www.dreamcgi.com", {
    font: "F1",
    size: 9,
    leading: 14,
  });

  if (commands.length > 0) {
    pages.push(commands.join("\n"));
  }

  // Assemble PDF 1.4 objects
  const objects = [];
  const addObject = (body) => {
    objects.push(body);
    return objects.length;
  };

  const catalogId = addObject(""); // placeholder 1
  const pagesId = addObject(""); // placeholder 2
  const fontRegularId = addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  const fontBoldId = addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");
  const fontMonoId = addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>");

  const pageIds = [];
  for (const contentStream of pages) {
    const streamLen = Buffer.byteLength(contentStream, "utf8");
    const contentId = addObject(`<< /Length ${streamLen} >>\nstream\n${contentStream}\nendstream`);
    const pageId = addObject(
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 612 792] ` +
        `/Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R /F3 ${fontMonoId} 0 R >> >> ` +
        `/Contents ${contentId} 0 R >>`
    );
    pageIds.push(pageId);
  }

  objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`;

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (let i = 0; i < objects.length; i++) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }

  const xrefOffset = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, "utf8");
}
