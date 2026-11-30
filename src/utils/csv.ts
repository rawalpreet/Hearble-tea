export type BlogPlanRow = {
  id: number;
  cluster: string;
  workingTitle: string;
  type: string;
  targetKeyword: string;
  productLink: string;
  linkToPillar: string;
  linkToRelatedPost: string;
  publishOrder: number;
  status: string;
};

/** Parse RFC-4180 CSV text, stripping any leading UTF-8 BOM and handling quoted commas. */
export function parseCsv(raw: string): string[][] {
  const text = raw.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      if (row.length > 1 || row[0] !== '') rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.length > 1 || row[0] !== '') rows.push(row);
  }

  return rows;
}

/** Parse the 200-row blog planner CSV into typed rows sorted by publish order. */
export function parseBlogPlanCsv(raw: string): BlogPlanRow[] {
  const rows = parseCsv(raw);
  if (rows.length < 2) return [];

  return rows
    .slice(1)
    .map((cols) => ({
      id: Number(cols[0]) || 0,
      cluster: (cols[1] ?? '').trim(),
      workingTitle: (cols[2] ?? '').trim(),
      type: (cols[3] ?? '').trim(),
      targetKeyword: (cols[4] ?? '').trim(),
      productLink: (cols[5] ?? '').trim(),
      linkToPillar: (cols[6] ?? '').trim(),
      linkToRelatedPost: (cols[7] ?? '').trim(),
      publishOrder: Number(cols[8]) || 0,
      status: (cols[9] ?? '').trim(),
    }))
    .sort((a, b) => a.publishOrder - b.publishOrder);
}
