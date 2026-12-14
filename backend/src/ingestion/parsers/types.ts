export interface ParsedPage {
  pageNumber: number | null;
  text: string;
}

export interface ParsedDocument {
  title: string | null;
  pages: ParsedPage[];
  pageCount: number | null;
}
