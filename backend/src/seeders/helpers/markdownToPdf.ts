import { PDFDocument, type PDFFont, rgb, StandardFonts } from 'pdf-lib';

const PAGE = { width: 612, height: 792 };
const MARGIN = { x: 72, top: 78, bottom: 84 };
const FIXED_DATE = new Date('2026-01-01T00:00:00Z');

interface Style {
  font: PDFFont;
  size: number;
  lineHeight: number;
  gapBefore: number;
  color?: ReturnType<typeof rgb>;
  indent?: number;
}

function wrap(text: string, font: PDFFont, size: number, width: number) {
  const lines: string[] = [];
  let line = '';

  for (const word of text.split(/\s+/)) {
    const candidate = line ? `${line} ${word}` : word;

    if (line && font.widthOfTextAtSize(candidate, size) > width) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }

  if (line) {
    lines.push(line);
  }

  return lines;
}

export async function markdownToPdf(markdown: string): Promise<Buffer> {
  const pdf = await PDFDocument.create();
  const serif = await pdf.embedFont(StandardFonts.TimesRoman);
  const serifItalic = await pdf.embedFont(StandardFonts.TimesRomanItalic);
  const sans = await pdf.embedFont(StandardFonts.HelveticaBold);
  const muted = rgb(0.35, 0.35, 0.35);

  const styles = {
    title: { font: sans, size: 17, lineHeight: 22, gapBefore: 0 },
    meta: { font: serifItalic, size: 9.5, lineHeight: 13, gapBefore: 8, color: muted },
    heading: { font: sans, size: 11.5, lineHeight: 16, gapBefore: 20 },
    body: { font: serif, size: 11, lineHeight: 15.5, gapBefore: 8 },
    item: { font: serif, size: 11, lineHeight: 15.5, gapBefore: 6, indent: 14 },
  } satisfies Record<string, Style>;
  const ink = rgb(0.1, 0.1, 0.1);

  const blocks = markdown
    .split(/\n\s*\n/)
    .map((block) => block.replace(/\s*\n\s*/g, ' ').trim())
    .filter(Boolean);
  const title = blocks[0]?.replace(/^#\s+/, '') ?? 'Document';

  let page = pdf.addPage([PAGE.width, PAGE.height]);
  let y = PAGE.height - MARGIN.top;

  blocks.forEach((block, index) => {
    const [style, text]: [Style, string] = block.startsWith('# ')
      ? [styles.title, block.slice(2)]
      : block.startsWith('## ')
        ? [styles.heading, block.slice(3)]
        : /^\d+\.\s/.test(block)
          ? [styles.item, block]
          : index === 1
            ? [styles.meta, block]
            : [styles.body, block];
    const indent = style.indent ?? 0;
    const lines = wrap(text, style.font, style.size, PAGE.width - MARGIN.x * 2 - indent);
    const needed = style.gapBefore + style.lineHeight * (style === styles.heading ? 3 : 1);

    y -= style.gapBefore;

    if (y - needed < MARGIN.bottom) {
      page = pdf.addPage([PAGE.width, PAGE.height]);
      y = PAGE.height - MARGIN.top;
    }

    for (const line of lines) {
      if (y - style.lineHeight < MARGIN.bottom) {
        page = pdf.addPage([PAGE.width, PAGE.height]);
        y = PAGE.height - MARGIN.top;
      }

      y -= style.lineHeight;
      page.drawText(line, {
        x: MARGIN.x + indent,
        y,
        size: style.size,
        font: style.font,
        color: style.color ?? ink,
      });
    }
  });

  const pages = pdf.getPages();

  pages.forEach((p, i) => {
    const label = `Page ${i + 1} of ${pages.length}`;

    p.drawText(label, {
      x: (PAGE.width - serif.widthOfTextAtSize(label, 9)) / 2,
      y: 44,
      size: 9,
      font: serif,
      color: muted,
    });
  });

  pdf.setTitle(title);
  pdf.setProducer('Cited demo library');
  pdf.setCreator('Cited demo library');
  pdf.setCreationDate(FIXED_DATE);
  pdf.setModificationDate(FIXED_DATE);

  return Buffer.from(await pdf.save({ useObjectStreams: false }));
}
