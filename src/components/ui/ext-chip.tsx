import * as React from "react";
import { cn } from "../../lib/utils";
import type { FileCategory } from "../../types/file";

export type FileKind = "doc" | "data" | "code" | "media" | "pack";

const KIND_BY_CATEGORY: Record<FileCategory, FileKind> = {
  pdf: "doc",
  docx: "doc",
  pptx: "doc",
  ebook: "doc",
  markdown: "doc",
  text: "doc",
  excel: "data",
  database: "data",
  geojson: "data",
  code: "code",
  html: "code",
  json: "code",
  log: "code",
  http: "code",
  subtitle: "code",
  image: "media",
  video: "media",
  audio: "media",
  font: "media",
  archive: "pack",
  binary: "pack",
  hex: "pack",
  certificate: "pack",
};

export const kindOf = (category: FileCategory): FileKind =>
  KIND_BY_CATEGORY[category] ?? "pack";

export interface ExtChipProps extends React.HTMLAttributes<HTMLSpanElement> {
  extension?: string;
  category: FileCategory;
}

/** File type badge. The color marks the kind of file, the text shows the extension. */
export const ExtChip = ({ extension, category, className, ...props }: ExtChipProps) => {
  const raw = (extension || category).replace(/\.$/, "");
  const label = raw.slice(raw.lastIndexOf(".") + 1).slice(0, 7);
  return (
    <span
      data-kind={kindOf(category)}
      className={cn("ext-chip", className)}
      {...props}
    >
      {label}
    </span>
  );
};
