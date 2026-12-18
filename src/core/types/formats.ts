export type ImageMimeType =
  | "image/jpeg"
  | "image/png"
  | "image/webp"
  | "image/gif"
  | "image/svg+xml"
  | "image/avif";

export type TableMimeType =
  | "text/csv" // .csv - Valores separados por comas
  | "text/tab-separated-values" // .tsv - Valores separados por tabs
  | "application/vnd.ms-excel" // .xls - Excel clásico (97–2003)
  | "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" // .xlsx - Excel moderno 2007 +
  | "application/vnd.ms-excel.sheet.macroEnabled.12" // .xlsm - Excel con macros
  | "application/vnd.ms-excel.sheet.binary.macroEnabled.12" // .xlesb - Excel binario
  | "application/vnd.oasis.opendocument.spreadsheet" // .ods - OpenDocument (LibreOffice / Calc)
  | "application/vnd.apple.numbers"; // .numbers - Apple Numbers
