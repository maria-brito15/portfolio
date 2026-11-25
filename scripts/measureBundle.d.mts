export const LIMITS: { js: number; css: number };
export interface Measure {
  page: string;
  js: number;
  css: number;
  files: { js: string[]; css: string[] };
}
export function referencedAssets(html: string): { js: string[]; css: string[] };
export function measureHtml(dir: string, page: string): Measure;
export function judge(
  results: { page: string; js: number; css: number }[],
  limits?: { js: number; css: number },
): string[];
export interface MeasureOptions {
  pages?: string[];
  limits?: { js: number; css: number };
}
export const TERMINAL_LIMITS: { js: number; css: number; launcher: number };
export interface TerminalMeasure {
  js: number;
  css: number;
  launcher: number;
  files: { js: string[]; css: string[]; launcher: string[] };
}
export function measureTerminal(
  dir: string,
  limits?: { js: number; css: number; launcher: number },
  page?: string,
): { result: TerminalMeasure; problems: string[] };
export function mainImportsTerminalCss(source: string): boolean;
export function parseArgs(argv: string[]): {
  dir: string;
  pages: string[];
  limits: { js: number; css: number };
  terminal?: boolean;
};
export function measureBundle(
  dir: string,
  options?: MeasureOptions,
): { results: Measure[]; problems: string[] };
