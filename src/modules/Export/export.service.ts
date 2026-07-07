import { ExportFile, ExportFormat } from "#modules/Export/export.types.js";
import { ListPlansFilters } from "#modules/Plans/plan.types.js";
import { PlanService } from "#modules/Plans/plan.service.js";

export class ExportService {
  constructor(private readonly planService: PlanService) {}

  async exportUserPlans(
    userId: string,
    format: ExportFormat,
    filters: ListPlansFilters = {},
  ): Promise<ExportFile> {
    const plans = await this.planService.listOwnPlans(userId, filters);

    if (format === ExportFormat.PDF) {
      return {
        filename:    "navigation-plans.pdf",
        contentType: "application/pdf",
        body:        buildPdfExport(plans),
      };
    }

    return {
      filename:    "navigation-plans.json",
      contentType: "application/json",
      body:        buildJsonExport(plans),
    };
  }
}

function buildJsonExport(
  plans: Awaited<ReturnType<PlanService["listOwnPlans"]>>,
): Buffer {
  return Buffer.from(
    JSON.stringify(
      { exportedAt: new Date().toISOString(), count: plans.length, plans },
      null,
      2,
    ),
    "utf-8",
  );
}

interface PdfLine {
  text?:   string;
  size?:   number;
  x?:      number;
  bold?:   boolean;
  spacer?: boolean;
}

const PAGE_TOP = 750;
const PAGE_BOTTOM = 50;
const LINE_GAP = 4;
const PLAN_GAP = 10;
const USABLE_HEIGHT = PAGE_TOP - PAGE_BOTTOM;

function formatDate(date: Date): string {
  return date.toISOString().replace("T", " ").replace(/\.\d{3}Z$/, " UTC");
}

function lineHeight(line: PdfLine): number {
  if (line.spacer) {
    return PLAN_GAP;
  }

  const fontSize = line.size ?? 10;
  return LINE_GAP + fontSize + 2;
}

function sectionHeight(lines: PdfLine[]): number {
  return lines.reduce((total, line) => total + lineHeight(line), 0);
}

function paginateSections(sections: PdfLine[][]): PdfLine[][] {
  const pages: PdfLine[][] = [];
  let currentPage: PdfLine[] = [];
  let y = PAGE_TOP;

  const startNewPage = (): void => {
    if (currentPage.length > 0) {
      pages.push(currentPage);
    }
    currentPage = [];
    y = PAGE_TOP;
  };

  for (const section of sections) {
    const height = sectionHeight(section);

    if (height <= USABLE_HEIGHT) {
      if (y - height < PAGE_BOTTOM && currentPage.length > 0) {
        startNewPage();
      }

      currentPage.push(...section);
      y -= height;
      continue;
    }

    for (const line of section) {
      const lineH = lineHeight(line);

      if (y - lineH < PAGE_BOTTOM && currentPage.length > 0) {
        startNewPage();
      }

      currentPage.push(line);
      y -= lineH;
    }
  }

  if (currentPage.length > 0) {
    pages.push(currentPage);
  }

  return pages.length > 0 ? pages : [[]];
}

function buildPlanLines(
  plan: Awaited<ReturnType<PlanService["listOwnPlans"]>>[number],
  index: number,
  total: number,
): PdfLine[] {
  const lines: PdfLine[] = [
    { text: `Plan ${index + 1} of ${total}`, size: 12, bold: true },
    { text: `ID        : ${plan.id}`, size: 10, x: 60 },
    { text: `Boat      : ${plan.boatIdentifier}`, size: 10, x: 60 },
    { text: `Status    : ${plan.status.toUpperCase()}`, size: 10, x: 60 },
    { text: `Start     : ${formatDate(plan.startDateTime)}`, size: 10, x: 60 },
    { text: `End       : ${formatDate(plan.endDateTime)}`, size: 10, x: 60 },
    { text: `Route     : ${plan.route.length} waypoint(s)`, size: 10, x: 60 },
  ];

  for (const [waypointIndex, waypoint] of plan.route.entries()) {
    lines.push({
      text: `  ${waypointIndex + 1}. lat ${waypoint.latitude}, lng ${waypoint.longitude}`,
      size: 9,
      x:    72,
    });
  }

  if (plan.rejectionReason) {
    lines.push({
      text: `Rejection : ${plan.rejectionReason}`,
      size: 10,
      x:    60,
    });
  }

  return lines;
}

function buildPdfExport(
  plans: Awaited<ReturnType<PlanService["listOwnPlans"]>>,
): Buffer {
  const sections: PdfLine[][] = [
    [
      { text: "Navigation Plans Export", size: 16, bold: true },
      { text: `Generated : ${formatDate(new Date())}`, size: 10 },
      { text: `Total     : ${plans.length} plan(s)`, size: 10 },
    ],
  ];

  if (plans.length === 0) {
    sections.push([{ text: "No plans match the selected filters.", size: 10 }]);
    return Buffer.from(buildPdfDocument(sections), "binary");
  }

  plans.forEach((plan, index) => {
    const section: PdfLine[] = [];

    if (index > 0) {
      section.push({ spacer: true });
    }

    section.push(...buildPlanLines(plan, index, plans.length));
    sections.push(section);
  });

  return Buffer.from(buildPdfDocument(sections), "binary");
}

function buildPageStream(lines: PdfLine[]): string {
  let y = PAGE_TOP;
  const parts: string[] = [];

  for (const line of lines) {
    if (line.spacer) {
      y -= PLAN_GAP;
      continue;
    }

    const fontSize = line.size ?? 10;
    y -= LINE_GAP;

    const x = line.x ?? 50;
    const font = line.bold ? "/F2" : "/F1";
    parts.push(
      `BT ${font} ${fontSize} Tf 1 0 0 1 ${x} ${y} Tm (${escapePdf(line.text ?? "")}) Tj ET\n`,
    );
    y -= fontSize + 2;
  }

  return parts.join("");
}

function buildPdfDocument(sections: PdfLine[][]): string {
  const pages = paginateSections(sections);
  const pageCount = pages.length;

  const pageObjectNums: number[] = [];
  const contentObjectNums: number[] = [];

  let nextObjectNum = 3;
  for (let i = 0; i < pageCount; i++) {
    pageObjectNums.push(nextObjectNum++);
    contentObjectNums.push(nextObjectNum++);
  }

  const font1Num = nextObjectNum++;
  const font2Num = nextObjectNum++;

  const objects: string[] = new Array(nextObjectNum);

  objects[1] = `1 0 obj<< /Type /Catalog /Pages 2 0 R >>endobj`;

  const kids = pageObjectNums.map((n) => `${n} 0 R`).join(" ");
  objects[2] = `2 0 obj<< /Type /Pages /Kids [${kids}] /Count ${pageCount} >>endobj`;

  for (let i = 0; i < pageCount; i++) {
    const pageNum = pageObjectNums[i];
    const contentNum = contentObjectNums[i];
    const stream = buildPageStream(pages[i]);

    objects[pageNum] =
      `${pageNum} 0 obj<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents ${contentNum} 0 R /Resources << /Font << /F1 ${font1Num} 0 R /F2 ${font2Num} 0 R >> >> >>endobj`;

    objects[contentNum] =
      `${contentNum} 0 obj<< /Length ${Buffer.byteLength(stream, "utf-8")} >>stream\n${stream}endstream endobj`;
  }

  objects[font1Num] =
    `${font1Num} 0 obj<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>endobj`;
  objects[font2Num] =
    `${font2Num} 0 obj<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>endobj`;

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];

  for (let i = 1; i < nextObjectNum; i++) {
    offsets.push(Buffer.byteLength(pdf, "binary"));
    pdf += `${objects[i]}\n`;
  }

  const xrefOffset = Buffer.byteLength(pdf, "binary");
  pdf += `xref\n0 ${nextObjectNum}\n0000000000 65535 f \n`;

  for (let i = 1; i < nextObjectNum; i++) {
    pdf += `${offsets[i].toString().padStart(10, "0")} 00000 n \n`;
  }

  pdf += `trailer<< /Size ${nextObjectNum} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return pdf;
}

function escapePdf(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}
