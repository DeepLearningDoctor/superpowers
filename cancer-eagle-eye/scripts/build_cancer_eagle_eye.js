#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

if (process.argv.length < 4) {
  console.error("Usage: node build_cancer_eagle_eye.js <cancer-data.json> <output-base>");
  process.exit(2);
}

const inputPath = path.resolve(process.argv[2]);
const outputBase = path.resolve(process.argv[3]);
const config = JSON.parse(fs.readFileSync(inputPath, "utf8"));

for (const key of ["cancer", "groups", "decisionFramework", "monitoring", "recurrence"]) {
  if (!config[key] || (Array.isArray(config[key]) && !config[key].length)) {
    throw new Error(`Missing required field: ${key}`);
  }
}

const variants = config.groups.flatMap((group) => group.variants || []);
if (!variants.length) throw new Error("At least one disease variant is required");

let serial = 100;
const elements = [];
const COLORS = {
  stroke: "#6b3f16",
  text: "#422006",
  muted: "#64748b",
  arrow: "#6b3f16",
  root: "#fff7e6",
  band: "#fffaf2",
  decision: "#102a4c",
  monitoring: "#0b4f4a",
  recurrence: "#4b1738",
};

function nextId(prefix) {
  serial += 1;
  return `${prefix}_${serial.toString(36)}`;
}

function base(type, x, y, width, height) {
  return {
    id: nextId(type), type, x, y, width, height, angle: 0,
    strokeColor: COLORS.stroke, backgroundColor: "transparent", fillStyle: "solid",
    strokeWidth: 2, strokeStyle: "solid", roughness: 1, opacity: 100,
    groupIds: [], frameId: null, seed: serial * 37, version: 1,
    versionNonce: serial * 53, isDeleted: false, boundElements: null,
    updated: 1, link: null, locked: false,
  };
}

function rect(x, y, w, h, fill, stroke = COLORS.stroke, radius = true) {
  const element = base("rectangle", x, y, w, h);
  element.backgroundColor = fill;
  element.strokeColor = stroke;
  if (radius) element.roundness = { type: 3 };
  elements.push(element);
  return element;
}

function ellipse(x, y, w, h, fill, stroke = fill) {
  const element = base("ellipse", x, y, w, h);
  element.backgroundColor = fill;
  element.strokeColor = stroke;
  elements.push(element);
  return element;
}

function textElement(x, y, w, h, value, size = 16, options = {}) {
  const element = base("text", x, y, w, h);
  element.strokeColor = options.color || COLORS.text;
  element.fontSize = size;
  element.fontFamily = 1;
  element.text = String(value);
  element.rawText = String(value);
  element.originalText = String(value);
  element.textAlign = options.align || "center";
  element.verticalAlign = options.valign || "middle";
  element.containerId = null;
  element.lineHeight = 1.18;
  element.baseline = Math.round(h * 0.72);
  elements.push(element);
  return element;
}

function arrow(x1, y1, x2, y2, color = COLORS.arrow) {
  const element = base("arrow", x1, y1, x2 - x1, y2 - y1);
  element.strokeColor = color;
  element.points = [[0, 0], [x2 - x1, y2 - y1]];
  element.startBinding = null;
  element.endBinding = null;
  element.startArrowhead = null;
  element.endArrowhead = "arrow";
  elements.push(element);
  return element;
}

function wrap(value, maxChars) {
  return String(value).split("\n").flatMap((line) => {
    const words = line.split(/\s+/);
    const rows = [];
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (candidate.length > maxChars && current) {
        rows.push(current);
        current = word;
      } else {
        current = candidate;
      }
    }
    if (current) rows.push(current);
    return rows;
  }).join("\n");
}

function survivalFill(rate) {
  if (rate < 20) return "#fee2e2";
  if (rate < 35) return "#ffedd5";
  if (rate < 50) return "#fef3c7";
  if (rate < 60) return "#ecfccb";
  return "#dcfce7";
}

function survivalFromMortality(value) {
  const numbers = String(value || "").match(/\d+(?:\.\d+)?/g)?.map(Number) || [];
  if (!numbers.length) return 50;
  return 100 - numbers.reduce((sum, n) => sum + n, 0) / numbers.length;
}

const margin = 40;
const columnWidth = Number(config.layout?.variantWidth || 235);
const columnGap = 22;
const diagramWidth = Math.max(900, margin * 2 + variants.length * columnWidth + (variants.length - 1) * columnGap);
const maxStages = Math.max(...variants.map((variant) => (variant.stages || []).length));
const stageStartY = 500;
const stageHeight = 126;
const stageGap = 18;
const footerY = stageStartY + maxStages * (stageHeight + stageGap) + 16;
const canvasHeight = Math.max(1040, footerY + 112);
const decisionX = diagramWidth + 26;
const decisionWidth = 470;
const sideX = decisionX + decisionWidth + 24;
const sideWidth = 480;
const canvasWidth = sideX + sideWidth + 40;

rect(diagramWidth / 2 - 260, 28, 520, 66, COLORS.root);
textElement(diagramWidth / 2 - 240, 42, 480, 38, `${config.cancer}: Clinically Relevant Variants`, 23);
textElement(margin, 102, diagramWidth - margin * 2, 30,
  config.subtitle || "Features that materially change treatment or survival", 15, { color: COLORS.muted });

let columnCursor = 0;
const variantPositions = [];
for (const group of config.groups) {
  const groupVariants = group.variants || [];
  const startColumn = columnCursor;
  const groupX = margin + startColumn * (columnWidth + columnGap);
  const groupWidth = groupVariants.length * columnWidth + Math.max(0, groupVariants.length - 1) * columnGap;
  rect(groupX, 150, groupWidth, 76, group.fill || "#eff6ff");
  textElement(groupX + 12, 161, groupWidth - 24, 27, wrap(group.name, Math.max(22, Math.floor(groupWidth / 10))), 18);
  textElement(groupX + 12, 191, groupWidth - 24, 20, group.subtitle || "", 13, { color: COLORS.muted });
  rect(groupX, 232, groupWidth, 31, COLORS.band);
  textElement(groupX + 10, 238, groupWidth - 20, 18, `Approx. prevalence: ${group.prevalence || "not established"}`, 11, { color: COLORS.muted });
  arrow(diagramWidth / 2, 94, groupX + groupWidth / 2, 150);

  for (const variant of groupVariants) {
    const x = margin + columnCursor * (columnWidth + columnGap);
    variantPositions.push({ variant, x, groupCenter: groupX + groupWidth / 2 });
    columnCursor += 1;
  }
}

for (const position of variantPositions) {
  const { variant, x, groupCenter } = position;
  const variantY = 296;
  const variantHeight = 126;
  const score = Number(variant.survivalRate3y);
  const variantFill = Number.isFinite(score) ? survivalFill(score) : "#f1f5f9";
  rect(x, variantY, columnWidth, variantHeight, variantFill);
  textElement(x + 12, variantY + 10, columnWidth - 24, variantHeight - 20,
    wrap([variant.name, variant.descriptor].filter(Boolean).join("\n"), Math.floor(columnWidth / 8.2)),
    15);
  rect(x, variantY + variantHeight + 6, columnWidth, 54, COLORS.band);
  textElement(x + 10, variantY + variantHeight + 10, columnWidth - 20, 18, `3y OS: ${variant.os3y || "not established"}`, 11, { align: "left" });
  textElement(x + 10, variantY + variantHeight + 27, columnWidth - 20, 24,
    wrap(`Prevalence: ${variant.prevalence || "not established"}`, Math.floor(columnWidth / 7.2)), 10,
    { align: "left", color: COLORS.muted });
  arrow(groupCenter, 263, x + columnWidth / 2, variantY);

  (variant.stages || []).forEach((stage, index) => {
    const y = stageStartY + index * (stageHeight + stageGap);
    const stageSurvival = Number(stage.survivalRate3y ?? survivalFromMortality(stage.mortality3y));
    rect(x, y, columnWidth, stageHeight, survivalFill(stageSurvival));
    textElement(x + 12, y + 11, columnWidth - 70, 24, stage.label, 14, { align: "left" });
    textElement(x + 12, y + 38, columnWidth - 24, stageHeight - 48,
      wrap(stage.treatment, Math.floor(columnWidth / 7.4)), 11, { align: "left" });
    ellipse(x + columnWidth - 61, y + 7, 55, 34, "#a84309", "#a84309");
    textElement(x + columnWidth - 57, y + 11, 47, 25, stage.mortality3y || "", 8, { color: "#ffffff" });
  });
}

function drawDecisionPanel() {
  const x = decisionX;
  const y = 28;
  const h = canvasHeight - 56;
  rect(x, y, decisionWidth, h, COLORS.decision, COLORS.decision);
  textElement(x + 24, y + 22, decisionWidth - 48, 34, "Clinical Treatment Decision Framework", 21, { color: "#ffffff" });
  textElement(x + 24, y + 58, decisionWidth - 48, 28, "High-yield, treatment-changing decisions", 12, { color: "#bfdbfe" });
  const startY = y + 104;
  const usable = h - 150;
  const gap = usable / config.decisionFramework.length;
  config.decisionFramework.forEach((step, index) => {
    const stepY = startY + index * gap;
    if (index > 0) arrow(x + 50, stepY - 35, x + 50, stepY - 7, "#b45309");
    ellipse(x + 31, stepY, 38, 38, "#38bdf8", "#7dd3fc");
    textElement(x + 31, stepY + 3, 38, 30, String(index + 1), 15, { color: "#082f49" });
    textElement(x + 86, stepY - 2, decisionWidth - 112, 23, step.title, 14, { align: "left", color: "#ffffff" });
    textElement(x + 86, stepY + 21, decisionWidth - 112, gap - 25,
      wrap(step.body, 47), 10, { align: "left", color: "#dbeafe" });
  });
  textElement(x + 24, y + h - 38, decisionWidth - 48, 22,
    "Confirm sequencing against the current local guideline and multidisciplinary plan.", 10,
    { color: "#93c5fd" });
}

function drawInfoPanel(x, y, w, h, fill, accent, title, subtitle, items) {
  rect(x, y, w, h, fill, fill);
  textElement(x + 24, y + 20, w - 48, 32, title, 20, { color: "#ffffff" });
  textElement(x + 24, y + 54, w - 48, 28, subtitle, 11, { color: accent });
  const startY = y + 96;
  const gap = (h - 118) / items.length;
  items.forEach((item, index) => {
    const itemY = startY + index * gap;
    ellipse(x + 24, itemY + 5, 12, 12, accent, accent);
    textElement(x + 50, itemY - 2, w - 74, 20, item.title, 13, { align: "left", color: "#ffffff" });
    textElement(x + 50, itemY + 18, w - 74, gap - 18,
      wrap(item.body, 58), 10, { align: "left", color: "#e5f3ff" });
  });
}

drawDecisionPanel();
const halfGap = 20;
const sideHeight = (canvasHeight - 56 - halfGap) / 2;
drawInfoPanel(sideX, 28, sideWidth, sideHeight, COLORS.monitoring, "#5eead4",
  "Monitoring Tools & Indices", "Use when the result can change management", config.monitoring);
drawInfoPanel(sideX, 28 + sideHeight + halfGap, sideWidth, sideHeight, COLORS.recurrence, "#f9a8d4",
  "Treatment After Recurrence", "Reconfirm biology, pattern, and prior exposure", config.recurrence);

rect(margin, footerY, diagramWidth - margin * 2, 86, "#fafafa", "#94a3b8");
textElement(margin + 22, footerY + 13, diagramWidth - margin * 2 - 44, 60,
  wrap(config.notes || "Rates are approximate population estimates; treatment requires current guideline review and individual clinical judgment.", 150),
  12, { align: "left", color: "#334155" });

const document = {
  type: "excalidraw", version: 2, source: "https://excalidraw.com", elements,
  appState: { viewBackgroundColor: "#ffffff", gridSize: null, theme: "light" }, files: {},
};

fs.mkdirSync(path.dirname(outputBase), { recursive: true });
fs.writeFileSync(`${outputBase}.excalidraw`, JSON.stringify(document, null, 2));

function escapeXml(value) {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function svgText(element) {
  const rows = String(element.text).split("\n");
  const lineHeight = element.fontSize * 1.18;
  const startY = element.y + (element.height - lineHeight * rows.length) / 2 + element.fontSize * 0.85;
  const start = element.textAlign === "left";
  const x = start ? element.x : element.x + element.width / 2;
  const anchor = start ? "start" : "middle";
  return rows.map((row, index) => `<text x="${x}" y="${startY + index * lineHeight}" font-family="Arial, sans-serif" font-size="${element.fontSize}" fill="${element.strokeColor}" text-anchor="${anchor}">${escapeXml(row)}</text>`).join("\n");
}

let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${canvasWidth}" height="${canvasHeight}" viewBox="0 0 ${canvasWidth} ${canvasHeight}">
<defs><marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L0,6 L9,3 z" fill="${COLORS.arrow}"/></marker></defs>
<rect width="${canvasWidth}" height="${canvasHeight}" fill="#ffffff"/>`;

for (const element of elements) {
  if (element.type === "rectangle") {
    svg += `\n<rect x="${element.x}" y="${element.y}" width="${element.width}" height="${element.height}" rx="12" fill="${element.backgroundColor}" stroke="${element.strokeColor}" stroke-width="${element.strokeWidth}"/>`;
  } else if (element.type === "ellipse") {
    svg += `\n<ellipse cx="${element.x + element.width / 2}" cy="${element.y + element.height / 2}" rx="${element.width / 2}" ry="${element.height / 2}" fill="${element.backgroundColor}" stroke="${element.strokeColor}" stroke-width="${element.strokeWidth}"/>`;
  } else if (element.type === "arrow") {
    svg += `\n<line x1="${element.x}" y1="${element.y}" x2="${element.x + element.width}" y2="${element.y + element.height}" stroke="${element.strokeColor}" stroke-width="2" marker-end="url(#arrow)"/>`;
  } else if (element.type === "text") {
    svg += `\n${svgText(element)}`;
  }
}
svg += "\n</svg>\n";
fs.writeFileSync(`${outputBase}.svg`, svg);

console.log(`${outputBase}.excalidraw`);
console.log(`${outputBase}.svg`);
