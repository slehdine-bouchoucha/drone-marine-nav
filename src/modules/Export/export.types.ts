export enum ExportFormat {
  JSON = "json",
  PDF  = "pdf",
}

export interface ExportFile {
  contentType: string;
  filename:    string;
  body:        Buffer;
}
