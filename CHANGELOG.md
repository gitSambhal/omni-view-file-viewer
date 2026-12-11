# Changelog

All notable changes to **OmniView File Viewer** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [4.5.0] - 2026-11-13

### Changed
- **Complete Linear/Zed-Grade Workbench UI/UX Overhaul (All Phases)**:
  - **Semantic Design Token Architecture**: Unified surface hierarchy (`bg-background`, `bg-card`, `bg-surface-subtle`, `bg-surface-elevated`, `border-border`, `text-foreground`, `text-muted-foreground`), `1px` hairline borders, `tabular-nums` telemetry, and `.apple-segmented-track` controls across every modal and format viewer.
  - **All 22 Format Viewers Restyled**: Harmonized `DocxViewer`, `ExcelViewer`, `ImageViewer`, `MediaGalleryViewer`, `MediaViewer`, `ZipViewer`, `PdfViewer`, `PptxViewer`, `CodeViewer`, `DatabaseViewer`, `EbookViewer`, and all text/code/inspector viewers to consistent `min-h-[38px]` contextual toolbars and adaptive light/dark themes.
  - **Modals & Shell Polish**: Replaced heavy drop shadows (`shadow-xl`/`shadow-2xl`) and legacy slate/purple accents across `CommandPalette`, `NpmTesterModal`, `FormatSeoModal`, `PasteFileModal`, and the global drag-and-drop overlay.
  - Maintained mandatory developer attribution for **Suhail Akhtar** ([suhail.top](https://suhail.top)).

## [4.4.2] - 2026-10-17

### Changed
- **Studio UI/UX Craft Overhaul (`taste-skill` + `frontend-design`)**:
  - **Curated Studio Typography**: Upgraded font stack to `Plus Jakarta Sans` (display headings), `DM Sans` (body/controls), and `JetBrains Mono` (code, file paths, and `tabular-nums` counters).
  - **Blueprint Cobalt & Obsidian Neutral Surface System**: Replaced generic violet/purple/pink accents with crisp **Blueprint Cobalt** (`#1A4BE0` light / `#3B82F6` dark) paired with calibrated 1-step neutral studio surfaces (`#F7F8FA`/`#FFFFFF` light and `#0A0C10`/`#12151C` dark) and 1px dark-mode inner edge highlights.
  - **Architectural Hairline Launch Page (`DropZone.tsx`)**: Redesigned the launch page with a focused drop anchor, single primary action CTA, zero-pill 3×2 hairline format matrix (`gap-px bg-border`), and streamlined 4-column scratchpad strip.
  - **Refined Workspace Chrome & Contrast**:
    - Removed thick left accent borders (`border-l-2`) and fixed active row hover button contrast in `Sidebar.tsx`.
    - Removed decorative pulsing dots (`animate-pulse` / `animate-ping`) from static header and tab badges (`Header.tsx`, `TabBar.tsx`, `MediaGalleryViewer.tsx`).
    - Replaced boxed uppercase/pill chips in `Footer.tsx`, `WorkspaceToolbar.tsx`, and `CommandPalette.tsx` with clean typographic dot separators (`·`).
    - Harmonized `ImageViewer.tsx` and `MediaGalleryViewer.tsx` into a cohesive neutral darkroom interface with `tabular-nums` telemetry and Blueprint Cobalt controls.
  - Maintained mandatory developer attribution for **Suhail Akhtar** ([suhail.top](https://suhail.top)).

## [4.4.1] - 2026-10-17

### Fixed
- **Landing Page UI & Box Clipping Resolution**:
  - Replaced problematic `justify-center` on scrollable container with `justify-start` and `my-auto` centering in `DropZone.tsx`, completely eliminating top-edge and bottom-edge clipping on laptop displays.
  - Optimized vertical padding and card spacing so the entire hero drop zone, popular formats grid, and scratchpad shortcuts fit within standard viewports with smooth downward scrolling when needed.

### Changed
- **SEO & Social Metadata Synchronization**:
  - Updated `<title>`, `<meta name="description">`, OpenGraph, Twitter cards, and Schema.org JSON-LD structured data in `index.html` to reflect the latest Dedicated Media Studio (arrow key navigation & lightbox) and pixel-perfect PowerPoint slide engine.
  - Synchronized `metadata.json` and `formatSeoData.ts` registries.
  - Maintained mandatory developer attribution for **Suhail Akhtar** ([suhail.top](https://suhail.top)).

## [4.4.0] - 2026-10-17

### Added
- **Dedicated Media Gallery & Lightbox Studio Viewer**:
  - **Arrow Key Media Navigation (`←` / `→`)**: Instant keyboard shortcuts and floating chevron overlays to cycle through all opened media files (images, videos, and audio tracks) seamlessly across workspace tabs without opening multiple browser tabs.
  - **Fullscreen Lightbox Studio Mode**: Cinema backdrop stage (`MediaGalleryViewer.tsx`) supporting interactive image zoom/pan/rotate, custom video playback controls with fit/fill options, and audio waveform visualizer.
  - **Interactive Filmstrip Carousel**: Collapsible bottom thumbnail bar with live previews for images, video frames, and audio badges for quick one-click jumping between media items.
  - **Gallery Grid View**: Toggle between Cinema Lightbox Stage and a multi-column thumbnail grid gallery to inspect all session media files at a glance.
  - **Automated Slideshow Engine**: Customizable auto-advance timer (3s, 5s, 10s) with a visual progress bar for hands-free media playback.
  - **Command Palette Integration**: Searchable `Open Fullscreen Media Lightbox Studio` command in Cmd+K palette.
  - **Developer Attribution**: Maintained for **Suhail Akhtar** ([suhail.top](https://suhail.top)).

## [4.3.9] - 2026-10-06

### Fixed
- **Pixel-Perfect PowerPoint (.pptx, .ppt, .odp) Slide Engine**:
  - **Exact Presentation Slide Order**: Resolved slide sequences directly from `ppt/presentation.xml` (`<p:sldIdLst>`) via `ppt/_rels/presentation.xml.rels`, ensuring custom ordered, moved, or deleted slides match Microsoft PowerPoint.
  - **True Proportional Typography Engine**: Font sizes calculated proportionally based on slide container query width (`calc(points * (100cqw / slideWidthPoints))`), eliminating text overflow, unwanted wraps, and clipping.
  - **Full-Bleed Canvas Edge-to-Edge Coordinate Accuracy**: Removed outer padding shifts from slide stage container, aligning all full-width headers, banners, cards, and shapes at exact percentage coordinates.
  - **Enhanced Geometric Shapes**: Added SVG and CSS clip-path support for triangles, diamonds, right/left arrows, callouts, roundRects, and connectors with outer drop shadows.
  - **Multi-Level Placeholder Cascading**: Child slide shapes without explicit `<a:xfrm>` inherit position, insets, and styling from `slideLayout` and `slideMaster` placeholders.
  - **Developer Attribution**: Maintained for **Suhail Akhtar** ([suhail.top](https://suhail.top)).

## [4.3.8] - 2026-10-06

### Fixed
- **True-to-Original PowerPoint (.pptx, .ppt, .odp) Visual Rendering Engine**:
  - **Slide Master & Layout Shape Inheritance**: Full support for `ppt/slideMasters/` and `ppt/slideLayouts/` static background shapes, brand logos, cards, and placeholder formatting inheritance so PPTX slides accurately reflect their original template design.
  - **Original Background & Color Pipeline**: Slide canvas now defaults to the slide master's authentic theme background (clean white or theme background) instead of artificial dark container overrides, eliminating unreadable text contrast.
  - **Dynamic Container Query Typography Scaling**: Font sizes now scale smoothly and proportionally with slide container width (`calc(fontSizePt * 0.12cqw + 8px)`), ensuring crisp wrapping and zero overflow across fullscreen, zoomed, or responsive mobile views.
  - **Multi-Stop Linear & Radial Gradient Support**: Parses `a:gradFill` with angle calculations and `a:gsLst` color stops for slide wallpapers and shape cards.
  - **Enhanced Table Formatting**: Implemented fixed column width ratios (`a:gridCol`), multi-row headers, cell backgrounds, borders, and vertical alignments.
  - **Synchronous Sample PPTX**: Generated a real in-memory `.pptx` presentation with 3 structured slides (Hero card, 3-column architecture, and metrics table) using `fflate` for immediate testing.
  - **Developer Attribution**: Maintained for **Suhail Akhtar** ([suhail.top](https://suhail.top)).

## [4.3.7] - 2026-10-06

### Fixed
- **Pixel-Accurate Original Canvas PowerPoint (.pptx & .ppt) Rendering**:
  - Implemented exact coordinate geometry engine (`a:xfrm` offsets `x`, `y` and dimensions `cx`, `cy` in EMUs converted to normalized canvas percentages).
  - Positioned shapes, text boxes, tables (`p:graphicFrame`), and embedded picture images (`p:pic`) at their authentic slide locations.
  - Added full visual styling reproduction:
    - Solid shape background fills (`a:solidFill` sRGB & theme scheme colors), borders (`a:ln`), and border radius for rounded geometries.
    - Text run formatting: exact font weights (bold), font styles (italic), underlines, strikethroughs, font sizes, font colors, and font families.
    - Paragraph alignments (`center`, `right`, `left`, `justify`) and vertical shape alignments (`top`, `center`, `bottom`).
    - Embedded picture decoding with object-fit scaling.
    - Slide master/layout background colors, gradients, and wallpaper images.
  - Added **"Original Layout" vs "Flow"** switch in the toolbar allowing users to switch between the exact original visual canvas and the structured text reader flow.
  - Developer Attribution: Maintained for **Suhail Akhtar** ([suhail.top](https://suhail.top)).

## [4.3.6] - 2026-10-06

### Fixed
- **PowerPoint PPT & PPTX High-Fidelity Rendering & Layouts**:
  - Re-engineered `presentationParser.ts` to parse complete OOXML shape trees (`p:sp`), graphic frames, tables (`a:tbl`), embedded media images (`p:pic` -> `ppt/media/*`), and speaker notes.
  - Implemented OLE2 Compound File FAT/sector chain stream reassembly for legacy PowerPoint 97–2003 (`.ppt`) files to decode `rtSlide`, `rtTextHeaderAtom`, `rtTextCharsAtom` (UTF-16LE), and `rtTextBytesAtom` (ASCII).
  - Enhanced `PptxViewer.tsx` with:
    - **True Presentation Canvas**: Supports Title slides with hero typography, Title & Content slides with custom styled bullets, Two-Column comparisons, Tables, and Image slides.
    - **Slide Navigator Thumbnail Sidebar**: Vertical thumbnail strip with auto-scrolling, slide counter, and quick jump.
    - **Presenter Slideshow Mode**: Fullscreen view with session timer, auto-advance play/pause, keyboard navigation (Space, Arrows, PageUp/Down, Home/End, F key for fullscreen, N key for notes).
    - **Multi-View Modes**: Seamless switching between Single Slide View, Grid Sorter, and Outline Document View.
  - Developer Attribution: Maintained for **Suhail Akhtar** ([suhail.top](https://suhail.top)).

## [4.3.5] - 2026-10-06

### Fixed
- **OpenDocument Spreadsheet (.ods) Categorization**:
  - Corrected MIME-type and extension detection order so that `.ods` (OpenDocument Spreadsheet) files properly open in the high-performance SheetJS Excel/Spreadsheet viewer with multi-sheet tabs, column sorting, formulas, and search, instead of falling into the E-book viewer.
- **PowerPoint (.ppt & .pptx & .odp) Universal Presentation Engine**:
  - Resolved loading failure for legacy Microsoft PowerPoint 97-2003 binary format (`.ppt`, `.pps`, `.pot` OLE2 compound files) and OpenDocument Presentations (`.odp`).
  - Added dedicated `presentationParser.ts` supporting binary PowerPoint records (`rtTextCharsAtom`, `rtTextBytesAtom`, `rtSlide`, `rtSlideListWithText`), OpenDocument XML pages (`draw:page`), and modern OOXML (`ppt/slides/slide*.xml`).
  - Enhanced viewer with keyboard arrow navigation, slide thumbnails, 16:9 presentation card stage, grid sorter view, outline text extraction, presenter notes, and fullscreen slideshow.

### Changed
- **Launch Page Streamlined to Popular Formats**:
  - Redesigned the launch page hero and format showcase to focus on the most popular file types:
    1. **Docs & PDF**: PDF, Word (`.docx`, `.doc`), OpenDocument (`.odt`), RTF, Plain Text.
    2. **Spreadsheets**: Excel (`.xlsx`, `.xls`), OpenDocument (`.ods`), CSV, TSV.
    3. **Presentations**: PowerPoint (`.pptx`, `.ppt`), OpenDocument Presentation (`.odp`), Keynote.
    4. **Images & Photos**: PNG, JPG, WebP, SVG, GIF, PSD.
    5. **Audio & Video**: MP4, WebM, MKV, MP3, WAV, FLAC.
    6. **Code & Archives**: ZIP, RAR, 7Z, TypeScript, Python, JSON, SQL.
  - Included sample `.ods` and `.pptx` files in "Try Sample Files" for instant testing.
  - Maintained developer attribution for **Suhail Akhtar** ([suhail.top](https://suhail.top)).

## [4.3.4] - 2026-10-06

### Changed
- **SEO & Launch Page Alignment for 150+ File Formats**:
  - **Comprehensive Format Registry & Directory**: Verified and documented all 150+ native file types across 23 distinct categories (PDF, Word DOCX, Excel XLSX, PPTX, Virtual Hard Disks VHD/VHDX, ISO, 7Z, RAR, CAB, DEB, Databases SQLite/DBF/MDB, Code in 50+ languages, Cinema Media, Fonts, Certificates, GeoJSON, and E-Books).
  - **Enhanced Applet SEO & Metadata**:
    - Updated HTML `<title>` and `<meta name="description">` to accurately communicate the full 150+ format coverage and in-memory virtual disk mounting capabilities.
    - Synchronized OpenGraph (`og:title`, `og:description`, `og:image`) and Twitter Card metadata.
    - Expanded Schema.org JSON-LD structured data with extensive `WebApplication`, `ItemList` (15 key format specifications), and `FAQPage` schemas.
    - Synchronized `metadata.json` application description.
  - **Updated Launch Drop Zone & Modal**:
    - Refreshed the drop zone description and quick clusters ("PDF & Office", "VHD, ISO & 7Z Disks", "SQLite, DBF & MDB", "Code (50+ Languages)", "Fonts & Certificates").
    - Added dedicated SEO records and directory cards for VHD, ISO, 7Z, RAR, CAB, DEB, Fonts, Certificates, GeoJSON, and E-Books.
  - **Developer Attribution**: Maintained attribution for **Suhail Akhtar** ([suhail.top](https://suhail.top)).

## [4.3.3] - 2026-10-06

### Fixed
- **Virtual Hard Disk (VHD) & Dynamic Disk Stability**:
  - Resolved `RangeError: Array buffer allocation failed` when parsing and mounting Virtual Hard Disks (VHD), disk images, and non-standard FAT partitions.
  - Added strict FAT12/FAT16/FAT32 boot sector validation (checking `0x55 0xaa` magic, valid sector sizes 512–4096 bytes, and power-of-2 cluster metrics).
  - Capped directory cluster chain traversal (maximum 64–128 clusters) to eliminate runaway while loops on unformatted or corrupt disk blocks.
  - Safeguarded lazy file extraction with a 50MB browser allocation ceiling and defensive try/catch blocks.
  - Added full GUID Partition Table (GPT) header inspection at LBA 1 alongside standard MBR partitioning.
  - Increased ArrayBuffer reading threshold to 150MB for virtual disk images and large archives.
- **Universal Multi-Format In-Memory Previews**:
  - Full preview support verified across all 21 file categories inside ZIP, TAR, VHD, ISO, 7Z, RAR, CAB, DEB, AR, and CPIO archives without disk extraction.
  - Developer Attribution: Maintained for **Suhail Akhtar** ([suhail.top](https://suhail.top)).

## [4.3.2] - 2026-10-06

### Added
- **Universal Multi-Format In-Memory Previews for Archives & Virtual Hard Disks (VHD)**:
  - **Complete File Format Support Inside Archives & VHDs**:
    - **PDF Documents**: Direct PDF.js canvas rendering with page navigation, thumbnails, zoom, rotation, and search.
    - **Vector & Raster Images**: `ImageViewer` with pan/zoom, rotation, CSS photo filters, dimensions inspection, and SVG support.
    - **Word Documents (.docx/.doc)**: Native in-memory `DocxViewer` rendering formatted typography and tables.
    - **Excel & Spreadsheets (.xlsx, .xls, .ods, .csv, .tsv)**: Interactive `ExcelViewer` with multi-sheet tabs and tabular grid navigation.
    - **PowerPoint Presentations (.pptx, .ppt)**: `PptxViewer` slide deck explorer with slide-by-slide and grid view modes.
    - **Databases & SQL**: `DatabaseViewer` supporting SQLite binary tables, DBF records, and SQL schema scripts.
    - **Markdown (.md)**: `MarkdownViewer` with GitHub-flavored markdown rendering, headers, lists, and syntax blocks.
    - **Web Pages (.html, .htm)**: `HtmlPreviewViewer` with live interactive responsive preview, DOM explorer, and console logging.
    - **JSON, XML, YAML**: `JsonXmlViewer` with collapsible tree nodes, color-coded types, search, and formatting.
    - **System Logs (.log)**: `LogViewer` with severity filtering (INFO, WARN, ERROR, DEBUG), timestamps, and search.
    - **Audio & Video**: Cinema-grade `MediaViewer` with playback speed, audio waveforms, timeline seeking, and media inspector.
    - **Typographic Fonts (.ttf, .otf, .woff, .woff2)**: `FontViewer` with custom pangram specimen studio and glyph preview.
    - **Certificates & Keys (.pem, .crt, .cer, .key)**: `CertificateViewer` inspecting validity dates, issuers, fingerprints, and keys.
    - **E-Books (.epub)**: `EbookViewer` with chapter navigation, themes (paper/sepia/dark), and typography settings.
    - **GeoJSON (.geojson, .kml)**: `GeoJsonViewer` with spatial feature inspection and map layer previews.
    - **Subtitles (.srt, .vtt)**: `SubtitleViewer` with timestamped cues and search.
    - **HTTP/REST (.http, .rest)**: `HttpRestViewer` parsing endpoints, headers, query parameters, and payloads.
    - **Binary Executables & System Drivers (.bin, .sys, .dll, .exe, .so)**: `BinaryInspectorViewer` with deep PE/ELF analysis and full Hex editor.
    - **Nested Archives & Disks**: Recursive in-memory `ZipViewer` to explore archives inside archives without extracting!
  - **Expanded 512KB Virtual Hard Disk Sample (`system_disk_c.vhd`)**:
    - Formatted with standard FAT16 filesystem and multi-cluster chaining.
    - Packed with real files across all categories: `MANUAL.PDF` (real multi-page PDF), `LOGO.SVG` (vector diagram), `DOCS.MD`, `CONFIG.JSO`, `INDEX.HTM`, `METRICS.CSV`, `SERVER.LOG`, `SCRIPT.PY`, `CONFIG.SYS`, `KERNEL.BIN`, and `README.TXT`.
  - **Seamless Tab Promotion**: "Open in Workspace Tab" button properly decodes text, sets MIME types, and initializes full workspace tab state for all file categories.
  - **Developer Attribution**: Maintained attribution for **Suhail Akhtar** ([suhail.top](https://suhail.top)).

## [4.3.1] - 2026-10-06

### Fixed
- **In-Memory PDF Preview Inside Archives & Containers**:
  - Replaced the blocked iframe preview with OmniView's native `PdfViewer` component powered by PDF.js (`pdfjs-dist`).
  - Added clean ArrayBuffer extraction slicing (`bytes.buffer.slice(byteOffset, byteOffset + byteLength)`) to guarantee zero-offset memory alignment for PDF.js document loading.
  - Enabled multi-page canvas rendering, page navigation controls, zoom, rotation, search, thumbnails, outline, and security decryption for PDFs directly inside ZIP, TAR, VHD, ISO, 7Z, and RAR archives.
  - Integrated dedicated rich viewers for Word (.docx), Excel (.xlsx), Database (.db/.sqlite/.sql), Markdown, and Code files directly within the container inspection pane.
  - Added `project_workspace.zip` with an embedded PDF specification document to the initial sample file set for instant testing.
  - Developer Attribution: Maintained for **Suhail Akhtar** ([suhail.top](https://suhail.top)).

## [4.3.0] - 2026-10-06

### Added
- **Universal Archive & Virtual Hard Disk (VHD/ISO) Suite**:
  - **Full Support for All Major Archive Formats**: Added client-side in-memory parsing for ZIP, TAR, TAR.GZ, TGZ, GZ, BZ2, 7Z, RAR (4.x/5.0), CAB, DEB, AR, and CPIO.
  - **Microsoft VHD & VHDX Virtual Hard Disk Mounting**: Reads 512-byte `conectix` footer, parses Fixed & Dynamic (BAT) disk structures, MBR/GPT partition tables, and mounts internal FAT12/16/32 volumes.
  - **ISO 9660 & Joliet Optical Disc Images**: Parses Volume Descriptors (`CD001`), root directory tables, and traverses nested directories.
  - **Direct In-Memory Previews Without Extraction**:
    - Click any file inside an archive or virtual disk to preview it immediately without extracting to physical disk!
    - Full image viewer (PNG, JPG, SVG, WebP, GIF), syntax-highlighted code & markdown, tabular CSV spreadsheets, in-memory PDF reader, audio & video playback, and hex byte inspector.
    - Added "Open in Workspace Tab" button to promote any extracted in-memory file into a first-class editor/viewer tab.
    - 1-click "Export All as ZIP" download for archives, VHDs, and ISO disc images.
  - **Sample Virtual Disks & Archives**: Built-in sample VHD (`system_disk_c.vhd`), TAR.GZ (`project_release.tar.gz`), and ISO image (`install_media.iso`).
  - **Developer Attribution**: Maintained attribution for **Suhail Akhtar** ([suhail.top](https://suhail.top)).

## [4.2.0] - 2026-10-03

### Changed
- **Anti-Clutter UI/UX Overhaul & Serene Workspace Layout**:
  - **Eliminated Giant Embedded Landing Blocks**: Removed the massive 500-line formats directory from the initial landing screen, replacing it with an ultra-clean, generous drop target and an intuitive link to the formats modal.
  - **Single-Elevation Depth & Zero-Pill Restraint**: Stripped static pill badges, redundant border boxes, and nested card containers in accordance with the Frontend Design Constitution.
  - **Uncluttered Executive Header**: Clean 44px top bar with subtle `⌘K` Quick Search, whisper-quiet document rename breadcrumb, and streamlined actions menu.
  - **Unified Single-Toolbar Architecture**: Eliminated duplicate zoom, print, and copy controls inside individual document viewers (`DocxViewer`, etc.) that were creating stacked double toolbars.
  - **Calm Sidebar Rhythm**: Refined sidebar file items with subtle border accents and gentle hover transitions, removing loud saturated row fills.
  - **Developer Attribution**: Maintained attribution for **Suhail Akhtar** ([suhail.top](https://suhail.top)) in HTML metadata, footer bar, and header info.

## [4.1.0] - 2026-10-03

### Changed
- **De-Cluttered & Streamlined Minimalist Studio**:
  - **Calm, Uncluttered Layout**: Stripped away noisy pseudo-hardware elements, fake screws, flashing blinking LEDs, and shouting all-caps text.
  - **Restored Typography Balance**: Re-introduced clean sans-serif typography (`Inter` / `Plus Jakarta Sans`) with natural hierarchy and comfortable margins; monospace is strictly reserved for code and numbers.
  - **Quiet Executive Header**: Single-row 48px header with subtle command search (`⌘K`), clean document title, theme toggle, and unified `Open File` button.
  - **Focused Document & Welcome Stage**: Serene drag-and-drop zone with breathable whitespace and 4 clear sandbox creation cards.
  - **Minimal Status Bar**: Clean footer with file metrics and developer attribution for **Suhail Akhtar** ([suhail.top](https://suhail.top)).

## [4.0.0] - 2026-10-03

### Changed
- **Reimagined UI/UX: Industrial Hardware & Field Studio (Teenage Engineering & Dieter Rams Inspired)**:
  - **Tactile Hardware Control Deck**:
    - Replaced generic software chrome with an industrial matte chassis, chamfered bezels, hardware screws, and recessed slot displays.
    - Added high-contrast monospace technical readouts (`FIELD-60x`, `IN-MEMORY MULTI-DECK`, `EXEC [⌘K]`).
    - Tactile pushbutton primary actions with industrial safety orange (`#FF4F00`) and signal channels (Safety Orange, Signal Green, Solar Amber, Laser Violet, Cyber Cyan, Radar Red).
  - **Cartridge Slot Multi-Deck (Tab Bar)**:
    - Tabs styled as physical hardware memory cartridges with LED power indicators, active slot indexes, and tactile eject pins.
  - **Field Action HUD (Toolbar)**:
    - Hardware-inspired optical zoom steppers, recessed reader mode selectors, hardware memory telemetry tags, and tactical dump pushbuttons.
  - **Cartridge Deposit Bay (Welcome Screen)**:
    - High-visibility drop bay target with tactile crosshair screws, hardware buffer generators (`[01] MARKDOWN`, `[02] PYTHON 3.12`, `[03] SQLITE MATRIX`, `[04] TYPESCRIPT`), and 60+ codec matrix inspection.
  - **Hardware Telemetry Chassis (Footer)**:
    - Low-profile status telemetry with live sync LED blinkers and mandatory developer attribution for **Suhail Akhtar** ([suhail.top](https://suhail.top)).

## [3.5.0] - 2026-10-03

### Changed
- **Bespoke UI/UX Elevation (Inspired by Workspace Principles, Distinctive OmniView Identity)**:
  - **Single-Row Executive Header**: Replaced literal Google Docs cloned ribbons and menus with an elegant, focused top bar following the Top Bar Contract (Brand logo + active document breadcrumb + command trigger + theme picker + primary action).
  - **Calm Rhythmic Spacing & Ergonomics**: Retained Google Workspace's celebrated 4px/8px rhythm, breathable padding, and crisp hairline dividers while eradicating literal knock-off elements (removed fake yellow stars, fake Google Drive search pills, and office menu clutter).
  - **Streamlined Workspace Utility Bar**: Compact 36px contextual action bar providing reader mode switching, zoom steppers/presets (50%–200%), format telemetry, copy, and export.
  - **Clean Modern Segmented Controls**: Swapped out hardcoded styles for accessible, zero-pill interactive segmented filter buttons in the sidebar.
  - **Attribution & Versioning**: Maintained developer attribution for **Suhail Akhtar** ([suhail.top](https://suhail.top)) and incremented release version to **`v3.5.0`**.

## [3.4.0] - 2026-10-02

### Added
- **Google Docs & Sheets Workspace UI/UX Overhaul**:
  - **Google Workspace Typography & Spacing Rhythm**:
    - Integrated Google Sans, Product Sans, Plus Jakarta Sans, and Roboto typography.
    - Upgraded baseline layout to Google Workspace 4px grid spacing, compact 36px ribbon toolbar, and hairline border styling (`#DADCE0` in light, `#3C4043` in dark).
  - **Authentic Google Docs & Sheets Header**:
    - Interactive document title with inline renaming (click to rename, Enter/blur to save).
    - Star document toggle with Google Docs yellow star state.
    - Cloud save status indicator: "All changes saved locally" in-memory guarantee.
    - Google Docs iconic pill Share button in Google Blue (`#1A73E8`) with 1-click URL sharing.
    - User account profile badge for **Suhail Akhtar** (`https://suhail.top`).
    - Full 8-menu Google Docs bar: `File`, `Edit`, `View`, `Insert`, `Format`, `Tools`, `Extensions`, `Help` with authentic keyboard shortcuts.
  - **Google Docs Ribbon Action Toolbar**:
    - Undo (`RotateCcw`), Redo (`RotateCw`), Print (`Printer`), Zoom dropdown presets (50%, 75%, 90%, 100%, 125%, 150%, 200%), Copy, Download, Hex inspector, and live disk sync status.
  - **Google Sheets Tab Bar & Side Panel**:
    - Google Sheets style tabs with format indicators, `+` add sheet circular button, and context menu.
    - Google Workspace Side Panel with Google Material rounded search bar and segmented category chips.
  - **Google Docs "Document on Desk" Elevation**:
    - Styled document and spreadsheet views with authentic Google Docs paper page shadow (`google-doc-sheet`).

## [3.3.0] - 2026-09-30

### Added
- **Comprehensive Search Engine Optimization (SEO) & Schema.org for Each Supported File Type**:
  - Implemented dynamic runtime head meta synchronizer (`useFormatSeo`) that dynamically sets `<title>`, `<meta name="description">`, `<meta name="keywords">`, OpenGraph social share cards, Twitter cards, canonical links, and Schema.org structured data whenever files are opened or format deep links are accessed.
  - Added dedicated **Format SEO & Structured Data Inspector Dialog** (`FormatSeoModal`):
    - Google Search Result Snippet Simulation preview for every format.
    - Official IANA MIME types and magic byte headers (%PDF-, SQLite format 3, PK\x03\x04, etc.).
    - High-intent target search queries & keyword tags.
    - Full Schema.org JSON-LD generation with 1-click "Copy JSON-LD Schema" and "Copy Canonical Link".
    - FAQPage structured data entities for rich Google search snippets.
  - Enriched root `index.html` with full `WebApplication` MIME `fileFormat` arrays, `ItemList` directory of supported formats, and search crawler `FAQPage` graphs.
  - Added "SEO Specs" inspection buttons across dashboard format cards and the supported formats modal.

## [3.2.0] - 2026-09-30

### Added
- **Interactive Supported File Types Dashboard**:
  - Embedded an interactive format explorer directly on the home dropzone / dashboard with category icons, file extension tags, and capability highlights.
  - Organized formats into 5 distinct categories: **Documents** (PDF, Word, Excel, PowerPoint, EPUB), **Code & Web** (TypeScript, JavaScript, Python, HTML, Markdown, REST API), **Data & SQL** (SQLite, DBF, Access MDB, JSON, GeoJSON), **Media & Assets** (Images, Audio, Video, Fonts), and **System & Security** (Archives, Certificates, Binaries, Hex Stream).
  - Integrated real-time format search bar and instant category filtering tabs.
  - 1-click launch from dashboard cards: launches in-browser sandboxes (Python, TypeScript, SQLite, Markdown) or triggers the native file picker pre-filtered with that format's extension.
  - Maintained zero-pill design discipline and high-contrast dark/light mode visual consistency.

## [3.1.0] - 2026-09-29

### Added
- **Fresh Primary Color System & Dynamic Accent Selector**:
  - Replaced legacy default Apple blue with high-energy **Electric Indigo** (`#4F46E5` light / `#6366F1` dark) as the modern primary identity.
  - Implemented dynamic **Primary Accent Color Selector** in the application header: instantly switch across 6 curated themes:
    - **Electric Indigo** (Default high-contrast modern indigo)
    - **Electric Violet** (Deep purple/violet spectrum)
    - **Cyber Emerald** (Vibrant terminal emerald)
    - **Ocean Cyan** (Clean marine cyan)
    - **Sunset Amber** (Warm amber gold)
    - **Neon Rose** (High-energy crimson rose)
  - Enhanced canvas contrast: crisp Slate White canvas (`#F8F9FC`) in light mode and Cyber Obsidian (`#0B0C10`) in dark mode with refined card and border styling.
  - Added distinctive top accent borders to active tabs in the TabBar, connecting them seamlessly to the workspace.

## [3.0.0] - 2026-09-29

### Added
- **Modern Studio UI/UX Overhaul & Best Practices Architecture**:
  - Re-architected application shell with modern SaaS workspace standards: single-elevation depth, 1440px desktop layout integrity, and disciplined 60-30-10 color distribution.
  - **Zero-Pill Compliance Across All Surfaces**: Completely eradicated static colored pill badges, bordered capsules, and static candy tags in favor of clean, quiet unboxed typography with typographic separators (`·`).
  - **Modern UI Components & Radix Accessibility**: Enhanced Radix-based Dialogs, Dropdown Menus, Context Menus, and Scroll Areas with solid Apple card surfaces (`bg-card`), tactile active-press feedback (`active:scale-[0.98]`), and visible WCAG-compliant focus rings.
  - **Modern Tabular Discipline**: Enforced monospace tabular figures (`font-mono tabular-nums`) across all byte sizes, line counters, hex offsets, and timestamps to eliminate layout jitter.
  - **Refined Spotlight Search (⌘K)**: Quick navigation command palette with categorized search items, instant keyboard navigation, and zero glass blur.
  - **Developer Attribution & SEO**: Maintained developer attribution for **Suhail Akhtar** ([suhail.top](https://suhail.top)) in `<head>` meta tags, footer status bar, and file headers.

## [2.9.6] - 2026-09-29

### Fixed
- **Vite Dep Optimizer Incompatibility & Stale Chunk Resolution**:
  - Configured `optimizeDeps.exclude: ['pdfjs-dist']` in `vite.config.ts` to prevent Vite from pre-bundling PDF.js into volatile shared chunk files that trigger 404 missing chunk errors (`chunk-*.js`).
  - Added `build.target: 'esnext'` and `optimizeDeps.esbuildOptions.target: 'esnext'` for native modern ES module and top-level await handling.
  - Cleared stale dep optimizer cache and restarted dev server.

## [2.9.5] - 2026-09-29

### Added
- **Apple Human Interface Guidelines (HIG) UI/UX Redesign (Strict Zero Glass UI)**:
  - Re-architected entire user interface to match Apple Human Interface Guidelines aesthetic: clean, purposeful, human-centered, and typography-first.
  - **Zero Glass UI Enforcement**: Completely removed all frosted glass, blurred backdrops (`backdrop-blur-*`), translucent hazy overlays, and gradient glass filters in favor of solid, opaque, physical surfaces with high-clarity contrast.
  - **Apple System Palettes**: Implemented Apple light mode canvas (`#F5F5F7`), solid card panels (`#FFFFFF`), Apple system blue (`#0071E3`), system gray borders (`#E5E5EA`), and dark mode system black (`#000000`), system gray 6 (`#1C1C1E`), and dark blue (`#2997FF`).
  - **macOS Window Traffic Lights**: Added signature macOS Sequoia window controls (Close `#FF5F56`, Minimize `#FFBD2E`, Zoom `#27C93F`) in the application header with interactive actions.
  - **Apple Segmented Controls**: Converted raw button lists into physical segmented control tracks (`apple-segmented-track`) with sliding solid active buttons and squircle corners (`rounded-lg`).
  - **macOS Safari / Finder Tabs**: Streamlined tab bar with physical tab docking, seamless content integration, and refined close affordances.
  - **Spotlight Command Palette**: Overhauled command palette (⌘K) to mirror macOS Spotlight with clean typography, high-contrast list selection, and keyboard navigation.
  - **Anti-Slop Zero-Pill Compliance**: Removed static candy pills and metadata chips, rendering info as unboxed clean text with typographic separators (`·`).

## [2.9.4] - 2026-09-28

### Fixed
- **In-Memory SQL Query Runner Case-Insensitive Column & Table Name Support**:
  - Fixed query runner throwing `Column does not exist: <column>` or returning empty results when column names in SQL queries did not match the exact case of table definitions.
  - Enabled `alasql.options.casesensitive = false` globally and across both `DatabaseViewer` and `runSQL` code runner.
  - Added robust case-insensitive `Proxy` wrappers for database table catalogs (`xcolumns`, `tables`, and row data records) ensuring seamless evaluation across lowercase (`firstname`), uppercase (`FIRSTNAME`), camelCase (`firstName`), snake_case (`first_name`), and bracketed identifiers (`[FirstName]`).
  - Added query preprocessor to convert SQL-standard double-quoted identifiers (`"FirstName"`, `"Customers"`) to bracketed identifiers while protecting string literal values.
  - Preserved original schema column casing when displaying query results in the output table and export files (CSV, JSON, TSV).

## [2.9.3] - 2026-09-28

### Added
- **Sizeable Split Sections in In-Memory SQL Console**:
  - Re-architected the In-Memory SQL Console in `DatabaseViewer` into a fully sizeable, responsive dual-pane split section layout.
  - Interactive **Draggable Splitter Bar** with mouse & touch support allowing smooth sizing of SQL Editor vs Query Output panes from 15% to 85%.
  - Added instant split presets on the divider bar (`25 : 75` Large Results, `44 : 56` Balanced IDE View, `70 : 30` Large Editor).
  - Added **Layout Orientation Toggle**: switch seamlessly between **Stacked (Vertical Split)** and **Side-by-Side (Horizontal Split)** for optimal use of widescreen displays.
  - Added dedicated **Section Maximize Modes**:
    - **Maximize Editor**: gives 100% space to the editor with a sleek docked results bar.
    - **Maximize Output**: gives 100% space to query results with a docked query bar.
    - **Restore Split**: returns to the custom sizeable ratio with one click.
  - Collapsible **Keywords & Table Schema Snippets bar** (`Sparkles`) to maximize vertical writing space.
  - Full-height flex layouts ensuring textarea, line numbers, and output grid scroll independently without double scrollbars or clipping.
  - Collapsible **Recent Query History** panel with execution time badges and one-click query replay.

## [2.9.2] - 2026-09-27

### Added
- **Expandable In-Memory SQL Console Box**:
  - Enhanced the In-Memory SQL Console in DatabaseViewer with full expandability, solving the cramped low-height issue.
  - Generous default height increased to 340px (from ~100-140px/5 rows).
  - Added dedicated one-click **Expand / Full View mode** (`Maximize2` / `Minimize2`) to allow writing and reviewing complex multi-line SQL queries with ease.
  - Added quick **Height Presets** in the toolbar (`220px Compact`, `340px Standard`, `520px Tall`).
  - Added an interactive **Draggable Bottom Resizer Bar** (`GripHorizontal`) allowing smooth height resizing anywhere from 160px to 850px.
  - Fully synchronized line numbering gutter with vertical scroll syncing (`onScroll`) and active cursor line highlighting.
  - Added status bar displaying current cursor position (`Ln X, Col Y`), total line count, and character metrics.
  - Added quick-action **Copy SQL** and **Clear Query** buttons in the console toolbar.
  - Enhanced the **Query Output** grid with its own expandable height mode (`Compact` / `Expand`) for comfortably reviewing large SQL result sets.

## [2.9.1] - 2026-09-23

### Fixed
- **Resolved Blank White Page on Startup**:
  - Replaced unsupported browser-side `process.env.NODE_ENV` check in `swRegister.ts` with `import.meta.env.PROD`, which was throwing an `Uncaught ReferenceError: process is not defined` prior to React mounting.
  - Added development service-worker cleanup to prevent stale workers from intercepting module requests.
  - Wrapped root mounting point in a global `ErrorBoundary` with reset and reload options to guarantee UI resilience.

## [2.9.0] - 2026-09-23

### Added
- **Fresh Upload-First Landing Page**:
  - App now opens to a clean, focused landing page instead of auto-loading sample tabs on first launch.
  - Features prominent local file browsing with native file picker (`Ctrl+O`), drag-and-drop dropzone, clipboard paste (`Ctrl+V`), and remote URL fetching.
  - Added a prominent, dedicated **"Open Sample Files"** button (with "10+ Demos" badge) to load sample files on demand anytime.
  - Enhanced Sidebar empty state with direct actions to open local files or explore sample files.

### Changed
- **Removed Duplicate & Unnecessary Controls**:
  - Eliminated duplicate global keyboard shortcut listeners across components.
  - Removed unused props (`onOpenNpmTester`, `onOpenRunnersGuide`, `onOpenLiveSyncDashboard`, `onOpenHexForCurrentTab`, `liveSyncCount`) passed into `Sidebar`.
  - Replaced hardcoded slate background classes on root shell with standard shadcn/ui design tokens (`bg-background text-foreground`).
  - Unified sample files loading lifecycle into a single background async pipeline (`handleLoadSampleFiles`).

## [2.8.1] - 2026-09-15

### Changed
- **Branding & Identity Alignment**:
  - Standardized application name to **OmniView File Viewer** across `metadata.json`, `<title>`, Open Graph tags, Twitter cards, PWA manifest, structured JSON-LD schema, and the top navigation bar.

## [2.8.0] - 2026-09-15

### Changed
- **Pure shadcn/ui Design & Clean Architecture**:
  - Removed multi-theme studio and extra theme selections to focus strictly on pure **shadcn/ui** styling.
  - Retained accessible Dark and Light theme toggle with persisted user preferences.
  - Streamlined Header, Command Palette, and Global navigation controls.

## [2.7.1] - 2026-09-15

### Changed
- **Deep Multi-Dimensional Design System Architecture (`src/index.css`, `src/services/designSystems.ts`, `src/types/designSystem.ts`)**:
  - **Authentic Corner Radii & Geometry Transformations**:
    - **IBM Carbon**: Strictly 0px sharp rectangular corners applied across all buttons, cards, dialogs, badges, tabs, and menus.
    - **HeroUI (NextUI)**: High pill-shaped 9999px / 16px fluid rounded curves on buttons, badges, and cards with smooth cubic-bezier transitions.
    - **Cyberpunk Amber**: Precision 2px industrial tech edges with electric glowing amber outlines.
    - **Ant Design & GitHub Primer**: Classic 6px enterprise curves with subtle borders.
    - **Nordic Arctic**: Generous 10px-12px rounded arctic curves.
  - **Dynamic Typography & Font Stacks**:
    - Embedded dedicated Google Fonts (`IBM Plex Sans` for Carbon, `Plus Jakarta Sans` for HeroUI, `Share Tech Mono` for Cyberpunk, and `Inter` for modern systems).
    - Added dynamic letter-spacing and monospaced typography mapping.
  - **Elevation, Shadows & Active Tab Indicators**:
    - Carbon active tabs feature iconic IBM Blue (`#0f62fe`) solid 3px top indicator bars with flat 0px shadow.
    - GitHub Primer and Ant Design feature bottom indicator border underlines.
    - HeroUI features soft violet glow shadows (`rgba(147, 83, 211, 0.3)`) and floating pill tab highlights.
    - Cyberpunk features glowing phosphor box shadows (`rgba(245, 158, 11, 0.35)`).
    - Catalyst features Tailwind UI top inset highlight bevels (`box-shadow: inset 0 1px 0 0 rgba(255, 255, 255, 0.2)`).

## [2.7.0] - 2026-09-15

### Added
- **Universal Design Systems Theme Engine (`src/services/designSystems.ts`, `src/types/designSystem.ts`)**:
  - Added support for 10 iconic enterprise, modern, and developer UI design systems:
    - **shadcn/ui (Default Modern)**: Minimalist zinc surfaces, high-contrast typography, and balanced 8px curves.
    - **IBM Carbon (Enterprise Sharp)**: Precision industrial geometry, sharp 0px corners, IBM Blue (`#0f62fe`), and gray-10/100 scales.
    - **Ant Design (Enterprise Classic)**: Daybreak Blue (`#1677ff`), corporate high-productivity workflows, and 6px corners.
    - **HeroUI / NextUI (Vibrant Modern)**: Futuristic violet (`#9353d3`), rich surface depths, and generous 14px pill curves.
    - **Mantine UI (Fluid SaaS)**: Ocean Azure (`#228be6`), balanced slate surfaces, and high-legibility components.
    - **Shopify Polaris (Commerce & Trust)**: Merchant Emerald (`#008060` / `#10b981`) and soft warm high-trust surfaces.
    - **Catalyst UI (Developer Pro)**: Precision Tailwind UI styling with sharp indigo tones (`#6366f1`) and developer surfaces.
    - **GitHub Primer (GitHub Classic)**: Octocat Blue (`#0969da` / `#2f81f7`) and iconic GitHub Dark surfaces.
    - **Cyberpunk Amber (High Contrast)**: Electric glowing amber (`#f59e0b`) on OLED obsidian pure black with 2px industrial edges.
    - **Nordic Arctic (Arctic Minimal)**: Calm arctic ice teal (`#88c0d0`), deep slate navy, and generous 10px rounded corners.
  - **Dynamic Zero-Runtime CSS Token Injection**: Updates CSS custom variables (`--background`, `--foreground`, `--primary`, `--radius`, `--border`, `--card`, etc.) on `:root` without DOM remounts or layout shifts.
  - **Design Systems Studio & Live Preview Modal (`ThemeSelectorModal.tsx`)**: Interactive modal showcasing each design system's interactive live controls, color swatches, radius metrics, and philosophy.
  - **Header & Command Palette Quick Switchers**: Switch themes in 1 click from the header dropdown menu or the `Ctrl+K` command palette.

## [2.6.1] - 2026-09-15

### Changed
- **UI/UX Decluttering & Layout Streamlining**:
  - **Minimalist Welcome & Drop Zone (`DropZone.tsx`)**: Replaced overcrowded multi-box landing layout with a clean, centered card with generous whitespace, crisp action triggers (Browse Local, Sample Files, Paste, From URL), and an uncluttered scratchpad strip.
  - **Subheader Bar Token Harmonization (`App.tsx`)**: Upgraded active file reader bar to use backdrop blur and semantic theme tokens, eliminating duplicated text and visual noise.
  - **Visual Hierarchy & Noise Reduction**: Streamlined header badges and explorer toolbar elements to focus on primary workspace tasks.

## [2.6.0] - 2026-09-15

### Added
- **Complete UI/UX Overhaul with shadcn/ui Design System**:
  - **Component Library (`src/components/ui/*`)**: Added Radix UI-backed accessible primitives including `Button`, `Badge`, `Card`, `Dialog`, `DropdownMenu`, `Tabs`, `Tooltip`, `Popover`, `Separator`, `Input`, `Textarea`, `Slider`, `Switch`, `ScrollArea`, and `Sonner`.
  - **Semantic CSS Variable Tokens (`src/index.css`)**: Implemented clean design tokens for background, foreground, primary, secondary, muted, accent, card, popover, border, and ring across light and dark themes.
  - **Refactored Application Views**:
    - `DatabaseViewer.tsx`: Migrated table browser, SQL console, schema inspector, and metadata viewer to use shadcn `Card`, `Tabs`, `Button`, `Badge`, `Input`, and `ScrollArea`.
    - `Header.tsx` & `TabBar.tsx`: Refactored toolbars and menus with shadcn `DropdownMenu`, `Button`, and `Badge`.
    - `Sidebar.tsx`: Elevated file explorer, search, and scratchpad launcher with `ScrollArea`, `Button`, `Badge`, and `DropdownMenu`.
    - `CommandPalette.tsx`: Redesigned quick launcher with shadcn `Dialog`, `Input`, and `ScrollArea`.
    - `ReaderSwitcher.tsx`: Replaced tab toggles with shadcn `Button` and `Badge` variants.
    - Modals (`ChangelogModal.tsx`, `SupportedFormatsModal.tsx`, `OpenFileFromUrlModal.tsx`): Refactored with shadcn `Dialog` and `ScrollArea`.

## [2.5.0] - 2026-09-15

### Added
- **Universal Database Engine & Binary Format Support (`dbParser.ts`, `DatabaseViewer.tsx`)**:
  - **dBASE / FoxPro (.dbf)**: Full binary decoding of dBase III, IV, and Visual FoxPro tables, extracting field descriptors (Character, Numeric, Date, Logical, Memo), record counts, and record rows into structured tables.
  - **Microsoft Access Database (.mdb, .accdb)**: Binary Jet 3.x/4.0 and ACE engine parser extracting catalog metadata, page allocations, table definitions, and row data.
  - **SQLite Binary Databases (.db, .sqlite, .sqlite3, .s3db, .sl3, .db3)**: Client-side header and page analysis extracting schema definitions, page sizes, and table rows.
  - **Firebird / InterBase (.fdb, .gdb)** & **MySQL Storage Engines (.myd, .ibd, .frm)** & **Embedded DBs (.duckdb, .sdf)**: Header inspection, schema synthesis, and record extraction.
  - **SQL Scripts & DDL Dumps (.sql, .dump, .ddl)**: Multi-statement clean parser splitting and sanitizing DDL/DQL for browser-based SQL execution.
- **In-Memory Interactive SQL Engine (AlaSQL)**:
  - Automatically loads and seeds parsed tables into an isolated in-memory SQL database.
  - Execute arbitrary queries: `SELECT`, `WHERE`, `ORDER BY`, `GROUP BY`, `JOIN`, `COUNT(*)`, and mathematical aggregations.
  - Query execution timers, syntax formatters (`Format SQL`), code snippet chips, and table name/column quick-insert buttons.
- **Multi-Tab Database Workspace (`DatabaseViewer.tsx`)**:
  - **Table Browser**: Fast data grid with search filter across all records, column sorting (asc/desc), pagination (10/25/50/100/500/all), and export to CSV/JSON/SQL.
  - **SQL Console**: Interactive query editor with line numbers, error alerts, execution history with 1-click re-run, and clipboard copying.
  - **Schema & DDL Inspector**: Visual table cards, column data types and lengths, row counts, and copyable `CREATE TABLE` DDL scripts.
  - **Database Metadata Inspector**: Engine type, signature, page sizes, record lengths, total pages, and text encoding info.
- **Sample Database Files (`sampleDbData.ts`, `sampleFiles.ts`)**:
  - `inventory_legacy.dbf`: Real dBASE III binary database with products, stock levels, unit prices, and restock dates.
  - `northwind_corp.mdb`: Microsoft Access Jet 4.0 binary database with corporate accounts and employee directories.
  - `analytics_production.sqlite`: SQLite 3 binary database with website analytics and visitor logs.

## [2.4.1] - 2026-09-15

### Changed
- **Toolbar Streamlining**: Removed the standalone quick "Paste" button from the top navigation bar and landing dropzone to reduce visual clutter, while keeping the full clipboard ingestion feature accessible via keyboard shortcuts (`Ctrl+V`/`Cmd+V`), the "Open" menu, sidebar, and Command Palette.

### Fixed
- **Encrypted PDF Post-Decryption Rendering Resolution**:
  - Resolved canvas mounting timing issue where newly unlocked encrypted PDFs failed to paint onto the canvas after password submission.
  - Eliminated Promise deadlock in `pdfjsLib.getDocument` by relying on deterministic `PasswordException` rejection rather than hung `onPassword` event loops.
  - Synchronized canvas container dimensions (`pageDimensions`) and DOM mounting with `requestAnimationFrame` ticks, guaranteeing page 1 renders immediately at crisp HiDPI resolution upon entering the decryption password.
  - Bundled dedicated Vite Web Worker asset (`pdf.worker.min.mjs?url`) with fallback to ensure reliable cross-environment worker execution.

## [2.4.0] - 2026-09-15

### Added
- **Encrypted & Password-Protected PDF Decryption Engine (`PdfViewer.tsx`)**:
  - **Interactive Document Unlock Screen**: Automatically intercepts PDF.js `PasswordException` (code 1 / code 2) and prompts user with a specialized decryption interface.
  - **Instant Verification & Error Handling**: Differentiates between initial password requirement and incorrect password entries with immediate feedback and visual indicators.
  - **Password Visibility Toggle & Auto-Focus**: Toggle between masked and unmasked characters with `Enter` key submission and auto-focus for seamless keyboard workflows.
  - **Persistent Session Decryption**: Safely retains document decryption credentials during active viewing so page changes, zoom steps, and rotations remain unlocked.
  - **Sample Audit Decryption Preset**: Bundled a sample password-protected PDF (`Confidential_Encrypted_Audit.pdf`) with one-click autofill credential hint (`omniview`) for immediate verification.
  - **Document Security & Re-Lock Control**: In-viewer security badge displaying encrypted status with one-click re-lock capability.

- **Ultra HD HiDPI Retina PDF Rendering Engine**:
  - **Hardware Pixel Ratio Optimization**: Dynamically multiplies canvas backing-store bitmap dimensions according to device pixel ratio (`window.devicePixelRatio`, reaching 2.0x–3.0x on Retina/4K displays) to eliminate blurriness and pixelation.
  - **Quality Preset Switcher**: Added in-toolbar quality dropdown offering `Ultra HD (Retina Auto)`, `High (1.5x)`, and `Standard (1.0x)` modes.
  - **Vector Font & Glyphs Accuracy**: Integrated CMap packed configurations (`cMapPacked`, `cMapUrl`) and standard font definitions (`standardFontDataUrl`) to prevent missing symbols or distorted typographic glyphs.
  - **Image Smoothing**: Enabled high-quality canvas image smoothing (`imageSmoothingQuality: 'high'`) across all rendering passes.

- **Advanced PDF Navigation & Document Inspection**:
  - **Table of Contents (Document Outline)**: Extracts and displays interactive bookmark hierarchy in a dedicated sidebar tab.
  - **Page Directory & Quick Jump**: Numerical page jump input field (`Page [ x ] of N`) with First Page, Previous, Next, and Last Page buttons.
  - **Fit-to-Width & Fit-to-Page**: One-click dynamic zoom adjustments matching container viewport dimensions.
  - **In-Document Text Search**: Client-side full-text search across all PDF pages with match count display and previous/next page match cycling.
  - **Document Security & Metadata Inspector**: Displays PDF metadata (Title, Author, Producer, Version, Encryption Status, and DPR Scale).
  - **Clean Print & Fullscreen Modes**: In-app print window launcher and immersive fullscreen reading mode.

### Fixed & Improved
- **Browser Memory Leak Prevention**: Added automatic object URL revocation (`URL.revokeObjectURL`) when closing individual tabs, closing all tabs, or closing other tabs in `App.tsx`.
- **Enhanced Ambiguous File Type Probing**: Extended magic byte detection in `fileDetector.ts` and `App.tsx` for binary files, detecting `%PDF-` leading headers regardless of file extension.
- **Spreadsheet Error Guarding**: Added graceful error handling in `ExcelViewer.tsx` to handle corrupted or invalid workbook structures cleanly.

## [2.3.0] - 2026-09-15

### Added
- **Open File from Copy-Pasting & Clipboard Ingestion (`PasteFileModal.tsx`)**:
  - **Universal Clipboard Ingestion**: Create and open new active workspace file tabs directly from copied clipboard contents (text, code, JSON, logs, SQL, or screenshots/images).
  - **Smart Content & Format Detection**: Automatically analyzes pasted text to identify file formats (JSON objects/arrays, SQL DDL/DQL, Python scripts, TypeScript/JavaScript, Markdown documentation, HTML snippets, CSV tables, CSS, Shell scripts, or Base64 images) and assigns the correct extension and syntax viewer.
  - **One-Click Clipboard Read (`navigator.clipboard`)**: Directly read text or binary image data with permission handling and fallback for manual pasting.
  - **Curated Starter Templates**: Pre-configured sample presets for JSON payloads, SQLite queries, Markdown documentation, Python 3.12 data analysis, and CSV tables.
  - **Global Workspace Paste (`Ctrl+V` / `Cmd+V`)**: Instant paste shortcut when viewing the workspace that opens the dialog prefilled or directly ingests pasted image screenshots.
  - **Seamless Integration**: Accessible via the Header quick action button, "Open" dropdown, Tools menu, Sidebar "+ New" menu, DropZone welcome screen, and Command Palette (`Ctrl+K`).

## [2.2.1] - 2026-09-15

### Removed
- **Poster Option**: Removed social media promotional poster generator modal and all corresponding launcher buttons across the Header, Footer, Tools menu, and Command Palette.

## [2.2.0] - 2026-09-04

### Added & Improved
- **Unified Workspace Layout & Collapsible Explorer Sidebar (`Sidebar.tsx`)**:
  - **Workspace File Drawer**: Integrated a collapsible sidebar (`Ctrl+B` / `Cmd+B`) showing all open workspace files with category icons, file size badges, active reader indicators, and unsaved changes dots.
  - **Memory & Storage Monitor**: Real-time aggregation of total files in memory, cumulative RAM footprint, and active live sync count.
  - **Quick Scratchpad Generator**: One-click creation of in-memory scratchpads for TypeScript, Python 3.12, SQLite, Markdown, HTML5 canvas, and JSON.
  - **Quick Tool Launchers**: Direct access to NPM Playground, Code Runners Guide, Live Sync Dashboard, Remote URL Fetcher, and Format Directory.
- **Global Command Palette (`CommandPalette.tsx`)**:
  - **Instant Keyboard Navigation (`Ctrl+K` / `Cmd+K`)**: Fast access to all open files, tools, and actions from anywhere in the app.
  - **Fuzzy Search & Grouping**: Smart filtering across Open Files, Quick Actions, Code Runners, and Workspace Tools.
  - **Full Keyboard Accessibility**: Up/Down arrow navigation, Enter to execute, Escape to dismiss, and instant action execution.
- **Streamlined Modern Header & Tools Hub (`Header.tsx`)**:
  - **Consolidated Navigation**: Organized top bar with Sidebar toggle, Command Palette launcher button with keyboard shortcut hint (`⌘K`), and a consolidated "Tools" dropdown menu.
  - **Quick Action Triggers**: Dedicated buttons for File Picker, In-Memory Scratchpads, and NPM Playground.
- **Enhanced Welcome & Feature Hub (`DropZone.tsx`)**:
  - **Instant Starter Scratchpads**: Interactive cards to quickly launch TypeScript, Python, SQL, or Markdown playgrounds when starting fresh or when all tabs are closed.
  - **Organized Format Categories**: Clear, high-contrast capability cards showcasing support for 60+ extensions without visual clutter.

## [2.1.0] - 2026-09-04

### Added
- **Dynamic NPM Package Loader & In-Browser Testing Engine (`codeRunners.ts`)**:
  - **Dynamic In-Memory CDN Package Resolution**: Load and execute any arbitrary NPM package directly in JavaScript/TypeScript sandboxes in real time via high-speed browser-compatible CDNs (`esm.sh` with automatic fallback to `cdn.jsdelivr.net`).
  - **Zero Local Installs**: Completely bypasses local `npm install` and Node.js dependencies — packages are loaded and cached in-memory client-side on demand.
  - **Smart Static & Dynamic Import Scanner**: Scans user code before execution for standard ES module `import ... from 'pkg'`, CommonJS `require('pkg')`, dynamic `import('pkg')`, and `npm('pkg')` statements, resolving all dependencies before running.
  - **Direct Sandbox Injection**: Injected `npm()`, `requireNpm()`, and `importModule()` helpers directly into the sandboxed execution scope for ad-hoc runtime module imports (e.g., `const _ = await npm('lodash')`).
  - **Multi-Level Module Cache**: In-memory module cache preventing duplicate network roundtrips for previously loaded NPM libraries.
- **Interactive NPM Package Tester & Live CDN Playground (`NpmTesterModal`)**:
  - **Instant Package Search & Test**: Search for any NPM package by name or scoped package (e.g. `@faker-js/faker`, `dayjs`, `mathjs`, `zod`, `lodash`), load its live exports, and run test code in an in-browser sandbox.
  - **Live Package Exports Inspector**: Automatically analyzes loaded module keys and functions with type badges (`Function`, `Object`, `Number`, `String`).
  - **Curated Package Presets**: 10+ popular pre-configured library playgrounds with ready-to-run interactive code examples:
    - *lodash* (Deep grouping & math aggregations)
    - *zod* (Schema validation & error handling)
    - *dayjs* (Date parsing, formatting & relative times)
    - *mathjs* (Complex math expressions, calculus & matrix arithmetic)
    - *canvas-confetti* (Direct DOM visual FX celebration animation)
    - *papaparse* (In-browser CSV parsing & transformation)
    - *chroma-js* (Color scales, conversions & palette generation)
    - *uuid* (Cryptographic v4 & v5 UUID generation)
    - *marked* (Markdown to HTML compilation)
    - *qs* (URL querystring serialization & parsing)
  - **One-Click Code Editor Actions**:
    - **Insert Import**: Directly inserts the corresponding ES6 import statement at the top of the currently active code tab.
    - **Open in New Tab**: Spawns a dedicated `.ts` / `.js` playground file with full syntax highlighting, editor status bar, and code runner integration.
    - **Copy Snippet**: Copies ready-to-use code with CDN import headers directly to clipboard.
- **Unified Navigation & Code Viewer Toolbar**:
  - Added dedicated **NPM** launcher buttons in the application Header and in the CodeViewer toolbar.

---

## [2.0.0] - 2026-09-04

### Fixed & Improved
- **Intelligent TypeScript vs MPEG-TS Video Disambiguation (`fileDetector.ts` & `App.tsx`)**:
  - **Resolution for Default Browser MIME Misidentification**: Web browsers and operating system file pickers assign `file.type = "video/mp2t"` to `.ts` files by default. OmniView now prioritizes TypeScript (`code`) for `.ts`, `.tsx`, `.mts`, `.cts`, and `.d.ts` files.
  - **Binary Header Content Sniffing (`probeAmbiguousCategory`)**: Probes the leading 2KB slice of ambiguous `.ts` / `.mts` files to detect true binary MPEG-2 Transport Stream sync packet sequences (`0x47` repeating at 188/376 byte intervals) and null byte density.
  - **Seamless Code Viewer Integration**: TypeScript files automatically open in the interactive Code Viewer with TypeScript syntax highlighting, type-safe execution, formatting, and font ligatures, while actual MPEG-2 video transport streams route to the Cinema Video Player.
  - **Universal URL Fetcher**: Open any remote file directly by pasting its URL (documents, code, spreadsheets, images, audio, video, databases).
  - **Intelligent URL Normalization**: Automatically converts standard GitHub (`github.com/.../blob/...`) and GitLab web links into raw downloadable streaming endpoints (`raw.githubusercontent.com/...`).
  - **CORS Proxy Fallback Engine**: If standard direct `fetch()` is blocked by target server CORS headers, OmniView offers a transparent 1-click CORS proxy fallback (`corsproxy.io`) so users can open remote assets without local server requirements.
  - **Sample Remote Presets**: Quick 1-click loading of popular remote files (GitHub Python algorithms, remote GeoJSON maps, NASA datasets, SQLite demo databases, remote Markdown READMEs).
- **Universal In-Browser Code Runners & Execution Engines (`codeRunners.ts` & `CodeRunnersModal`)**:
  - **JavaScript & Modern ES2024 / ES Modules**: Full in-memory AST compiler and sandbox with top-level `await`, `import`/`export` resolution, custom console interceptors, return-value capture, and async execution.
  - **TypeScript & TSX Engine (Sucrase AST Compiler)**: Replaced naive regex stripping with the high-performance Sucrase compiler. Accurately compiles TypeScript interfaces, type aliases, enums, generic functions, type assertions, class properties, and JSX/TSX syntax.
  - **Safe Require & Module Resolver**: Custom browser-side `require` proxy supporting `react`, `alasql`, `math`, `crypto`, `path`, `util`, `events`, and `buffer` built-ins with fail-safe mock proxies for external libraries.
  - **Python 3.12 (Pyodide & Local Engine)**: Integrated CPython 3.12 WebAssembly via Pyodide with fallback offline execution engine for algorithms, math, and data processing.
  - **SQL Relational Database Engine (AlaSQL)**: In-memory relational database runner supporting `CREATE TABLE`, `INSERT`, `SELECT`, `JOIN`, and aggregations with interactive results data tables.
  - **Bash / Unix Shell Pipeline Simulator**: In-browser command pipeline execution supporting pipes (`|`), standard Unix utilities (`echo`, `grep`, `sort`, `uniq`, `wc`, `head`, `tail`, `base64`, `date`, `cat`), and environment variables.
  - **JSON & Data Transformation**: Live syntax validator and data structure return-value inspector.
  - **Regular Expression Pattern Matcher**: Real-time RegExp tester parsing `/pattern/flags` against target text with matches counter and capture groups table.
  - **Brainfuck Turing Machine VM**: Complete 30,000-cell memory tape emulator.
  - **Rich Output Console**: Interactive execution drawer with color-coded log badges (`LOG`, `INFO`, `WARN`, `ERROR`, `RETURN`, `TABLE`), interactive tabular data grids, milliseconds execution timer, and copy output buttons.
  - **Code Runners Directory Guide**: Interactive modal detailing all engine specs, capabilities, security isolation sandbox, and "Try in Editor" sample code snippets.

---

## [1.9.0] - 2026-09-04

### Added
- **True Fullscreen Video Cinema Studio Player (`MediaViewer`)**:
  - **Full-Viewport Cinema Mode**: Edge-to-edge video canvas eliminating fixed max-width constraints, outer container borders, and padding.
  - **Black Bar Eliminator / Aspect Fit Controls**: Instant toggle between *Fit Screen* (`object-contain`), *Fill / No Bars* (`object-cover` with smooth centered crop), and *Stretch* (`object-fill`).
  - **Auto-Hiding Floating Overlay Controls**: Controls float over the video stream with subtle radial/linear gradients and smoothly auto-hide after 2.5s of inactivity while playing. The cursor is hidden when controls are dismissed for a clean cinematic view.
  - **Dual Fullscreen Engine**: Native Fullscreen API with graceful fallback to In-Window Theater Mode (`fixed inset-0 z-[99999]`) ensuring full-screen playback works flawlessly even within restricted iframe containers.
  - **Interactive Scrubbing & Time Tooltip**: Responsive timeline scrubber displaying live hover timestamp tooltips and remaining/elapsed time display.
  - **Keyboard Shortcuts**: Complete desktop hotkeys (`Space`/`K` to play/pause, `F` for fullscreen, `T` for theater mode, `M` for mute, `J`/`L` or `Left`/`Right` for 5s jumps, and `Up`/`Down` for volume).
  - **Animated Splash Feedback**: Visual pulse indicator on play/pause clicks directly on the video.
- **Offline Video & Audio Synthesis Engine (`sampleMedia.ts`)**:
  - Built-in canvas and WebM/MP4 generator creating offline video loops with animated geometry, real-time timecodes, and dynamic visualizer bars.
  - Synthesized 16-bit stereo PCM WAV generator creating smooth ambient chords for offline audio testing without network dependencies.

### Fixed
- **DocxViewer Infinite Loading**: Resolved bug where files without binary ArrayBuffer or text fallback remained locked in an infinite loading spinner.
- **PptxViewer Error Handling**: Added dedicated error boundary state and empty slide fallback preventing silent failures on corrupted or non-standard PPTX archives.
- **MediaViewer Prop Synchronization**: Connected `fileRaw` direct object URL fallback to prevent broken media src issues.

---

## [1.8.0] - 2026-09-02

### Added
- **Search-Enabled View / Reader Switcher**:
  - Integrated real-time reader search bar across all 23+ viewers by name, description keywords, category group, and supported file extensions.
  - Interactive "Suggested for this file" badge highlighting recommended reader modes.
  - Fast keyboard navigation (`Esc` to dismiss) and auto-focused search input.
- **Intelligent Quick Switcher Chips Engine**:
  - Dynamically calculates valid view modes tailored strictly to the active file's genuine capabilities:
    - **JSON / XML / YAML / TOML**: `Tree` + `Code` + `Text` + `Hex` (and `Preview` for XML/SVG)
    - **GeoJSON**: `Map` + `Tree` + `Code` + `Text` + `Hex`
    - **Live Web / HTML / SVG**: `Preview` + `Code` + `Tree` + `Text` + `Hex`
    - **Markdown**: `Markdown` + `Code` + `Text` + `Hex`
    - **Source Code (TS, JS, Python, C++, Rust, Go, CSS, etc.)**: `Code` + `Text` + `Hex` (omits invalid Tree inspector)
    - **HTTP / REST API**: `HTTP Studio` + `Code` + `Text` + `Hex`
    - **Database / SQL**: `Database` + `Code` + `Text` + `Hex`
    - **Spreadsheet / CSV / Excel**: `Table` + `Text` + `Code` + `Hex`
    - **Binaries (EXE, DLL, ELF, WASM)**: `PE Inspector` + `Hex`
    - **Documents (PDF, DOCX, PPTX)**: `Document Viewer` + `Archive` (for Zip-based office docs) + `Hex`
    - **Images, Audio & Video**: Native viewer + `Hex`
- **Dropdown Z-Index & Stacking Protection**:
  - Elevated subheader bars with `relative z-30` and dropdown container with elevated stacking `z-50` / `9999` to eliminate rendering behind iframes, canvases, and split panes.

---

## [1.7.0] - 2026-09-02

### Added
- **Full-Featured Interactive Code Editor & Typography Engine (`CodeViewer`)**:
  - **Multi-Language Code Formatter**: 1-Click Code Formatting engine with Prettier standalone (`Shift + Alt + F` / `Ctrl + Shift + I` / `Cmd + Shift + I`) with specialized formatters for JavaScript, TypeScript, JSX, HTML, CSS, SCSS, Markdown, YAML, SQL (keyword capitalization and clause breaking), and JSON.
  - **Granular Line Height & Spacing Controls**: Adjustable line heights for code reading (*Compact 1.35x*, *Normal 1.6x*, *Relaxed 1.85x*, *Spacious 2.1x*).
  - **Monospace Font Family Selection**: Selectable high-legibility developer typefaces including *JetBrains Mono*, *Fira Code*, *Cascadia Code*, *Consolas / Monaco*, and *System Monospace* with ligatures support.
  - **Font Scale & Zoom**: 10px to 26px font-size range with responsive gutter line numbers synchronization.
  - **Enhanced Code Editing & Indentation**: Smart `Tab` / `Shift + Tab` multi-line indentation without focus loss, Enter key auto-indentation with brace expansion, and auto-closing brackets/quotes.
  - **Search & Replace Bar (`Ctrl + F` / `Cmd + F`)**: Integrated find & replace with match counter (`1 of 12`), Next/Previous navigation, Case Sensitive mode (`Aa`), Replace, and Replace All.
  - **Real-Time Editor Status Bar**: Live Line & Column indicator, selection character counter, total lines, character count, tab width, and UTF-8 encoding.
- **Enhanced Live Sync Engine v2 (`useLiveSync`)**:
  - **Bidirectional Disk Sync**: Direct save to disk (`Ctrl + S` / `Cmd + S` or Save button) using the File System Access API (`fileHandle.createWritable()`) with fallback Save As picker.
  - **Drag-and-Drop Handle Detection**: Dropping files onto the application automatically extracts `FileSystemFileHandle` from modern browser dataTransfer items for instant continuous live synchronization.
  - **Manual Disk Reload & Live Status**: 1-Click "Reload from Disk" and real-time live sync indicators showing active disk watch status and unsaved edits state.

---

## [1.6.0] - 2026-09-01

### Added
- **Full Interactive E-Book (.epub) Engine**:
  - Direct client-side decompression and parsing of `.epub` zip archives into full multi-chapter books using `JSZip`.
  - Parses `META-INF/container.xml`, OPF packages, manifest metadata, spine reading order, and NCX/Nav table of contents.
  - Resolves and renders embedded illustrations, cover art, and diagrams as data URLs.
  - **Reading Modes & Appearance Controls**:
    - 4 Reading Themes: *Paper Light*, *Warm Sepia*, *Slate Midnight*, and *OLED Pure Dark*.
    - Typefaces: Serif (Georgia/Playfair), Sans-Serif (System), Monospace, and Dyslexic.
    - Font scale slider (12px to 28px), line-height spacing (Compact, Normal, Relaxed), and column width options.
    - Table of Contents sidebar with reading progress counters and chapter word counts.
    - Real-time book search across all chapters with instant chapter jumping.
    - Web Speech API **Read Aloud** Text-to-Speech audio reader.
    - Chapter bookmarks with local persistence.
- **Universal Code Sandbox & Script Runner (`CodeViewer`)**:
  - In-browser safe execution sandbox for **JavaScript**, **TypeScript**, **Python**, and **Shell / Bash** scripts.
  - Interactive bottom drawer terminal capturing execution time in milliseconds, return values, and real-time logs (`console.log`, `console.info`, `console.warn`, `console.error`).
  - Seamless 1-click **Live HTML Preview** and **SQL Studio** runner integration.
  - Demo EPUB book (*"The Art of Offline Computing"* by Suhail Akhtar) included in sample files.

---

## [1.5.0] - 2026-09-01

### Added
- **100% In-Memory Real-Time SQL Query Execution Engine**:
  - Integrated full client-side relational SQL execution engine (`alasql`) supporting `SELECT`, `JOIN`, `GROUP BY`, `INSERT`, `UPDATE`, `CREATE TABLE`, and DDL/DML statements.
  - Real-time SQL console with keyboard shortcut (`Ctrl + Enter`), query execution timer in milliseconds, success/error feedback badges, and query history carousel.
  - Interactive table browser with record filtering, row numbers, NULL value formatting, and table switching.
  - 1-Click CSV and JSON query results exporter.
- **HTML Live Preview Studio (`.html`, `.htm`, `.xhtml`)**:
  - Interactive live sandbox iframe with client-side JavaScript execution and embedded console log capturing (`console.log`, `console.warn`, `console.error`, and uncaught runtime errors).
  - View modes: **Live Preview**, **Split View** (Source code on left, Live rendering on right), **Source Code**, and **DOM Tree Hierarchy** inspector with element tag, ID, and class filtering.
  - Responsive viewport controls with device presets: Responsive Desktop, Tablet (768px), and Mobile (375px).
  - Quick action toolbar to reload iframe, open in external browser tab, copy source, or download file.
  - Seamless 1-click **Live Preview** button in Code Viewer and Reader Switcher for all HTML, SVG, and web files.

---

## [1.4.0] - 2026-09-01

### Added
- **Localhost & Private Network Permission Gateway**:
  - Interactive popup modal triggered whenever an HTTP/REST request targets `localhost`, `127.0.0.1`, or local private network endpoints.
  - Transparent Private Network Access (PNA) & CORS security rationale explanation.
  - "Allow & Execute Request" with session preference retention.
  - 1-Click "Copy cURL Command" for terminal execution without browser sandbox restrictions.
  - Interactive Local CORS Configuration Guide with copyable snippets for Node.js Express, Python FastAPI, and Go.
- **Comprehensive Supported Formats & Capabilities Directory (`SupportedFormatsModal`)**:
  - Searchable directory of 60+ supported file extensions across 15 format categories with capability badges.
  - Fast search by extension, category, or feature keywords.
  - Direct trigger from Header and Landing Page.
- **Redesigned Landing Page & Format Showcase**:
  - Category showcase cards (HTTP/REST, PE/DLL Binaries, Fonts, SQL Databases, Documents, Spreadsheets, Code & Config, Media & Archives).
  - Quick action to explore full directory and load interactive demos.

---

## [1.3.0] - 2026-09-01

### Added
- **HTTP & REST Client Studio (`.http`, `.rest`)**:
  - Interactive multi-request parser for JetBrains / VS Code REST Client files.
  - Variable definition (`@var = value`) and substitution (`{{var}}`).
  - Request execution via client-side `fetch` with status pill, response timing, headers inspector, and formatted JSON/Text body.
  - 1-Click cURL command generator for CLI and terminal testing.
- **Binary & DLL PE Header Inspector (`.dll`, `.exe`, `.so`, `.dylib`, `.wasm`, `.class`, `.pyc`)**:
  - Deep binary analysis parsing PE/COFF architecture (x86, x64, ARM64), subsystem, entry point RVA, image base, and timestamp.
  - Section table explorer inspecting `.text`, `.rdata`, `.data`, `.pdata`, `.reloc` sizes and memory offsets.
  - Extracted symbol/ASCII string scanner with specialized filters for Win32/System APIs, HTTP/HTTPS URLs, file paths, and GUIDs.
  - Direct integration with Hex Byte Inspector.
- **Typographic Font & Glyph Specimen Studio (`.ttf`, `.otf`, `.woff`, `.woff2`)**:
  - Dynamic in-browser font loading and rendering.
  - Specimen waterfall viewer with standard font scales (12px to 72px).
  - Standard character glyph grid with unicode hex points and 1-click clipboard copy.
  - Interactive customizer with font size, letter-spacing, and line-height controls.
- **Cryptographic Certificate & Key Inspector (`.pem`, `.crt`, `.cer`, `.key`, `.pub`, `.csr`)**:
  - PEM block detection for X.509 certificates, RSA private keys, and public keys.
  - Payload length calculation, estimated bit length (2048-bit, 4096-bit, ECC), and raw encoded structure viewer.

---

## [1.2.0] - 2026-09-01

### Added
- **Dynamic Reader Switcher ("View As / Reader Mode")**: Switch the active view for any file dynamically between Code/Syntax Highlighter, JSON/Data Tree, Markdown Formatter, Plain Text, Log Analyzer, Hex Byte Inspector, Table Grid, GeoJSON Map, Subtitles, E-Book Reader, and Database SQL Console.
- **App-Level Global Drag-and-Drop**: Drop files anywhere across the entire browser viewport with a responsive full-screen drop overlay and instantaneous tab opening.
- **Resilient Large Media & MP4 Streaming**: Re-architected media loading to use zero-copy `URL.createObjectURL` streaming, eliminating browser ArrayBuffer memory allocation limits and permission errors when opening large video files (e.g. multi-gigabyte `.mp4`, `.mkv`, `.webm`).
- **Enhanced Configuration & Code Detection**: Config and environment files (`.env`, `.yaml`, `.yml`, `.toml`, `.ini`, `.conf`, `.properties`) now default cleanly to Code View with syntax coloring, with 1-click dynamic switching to structured Tree or Text views.

---

## [1.1.0] - 2026-09-01

### Added
- **Log Viewer**: Live filter severity pills (ERROR, WARN, INFO, DEBUG, SUCCESS), timestamp extraction, and keyword filtering for `.log`, `.out`, `.err`, and `syslog`.
- **GeoJSON & Spatial Map Viewer**: Feature count, geometry type badges, properties inspection tables, and coordinate viewers for `.geojson`, `.gpx`, `.kml`, and `.topojson`.
- **Subtitle & Caption Reader**: Formatted dialogue cue cards and timestamp ranges for `.srt`, `.vtt`, `.ass`, `.sub`.
- **E-Book & OpenDocument Viewer**: Word count analytics, estimated reading time, and typography controls for `.epub`, `.odt`, `.rtf`, `.pages`.

---

## [1.0.0] - 2026-09-01

### Added
- **100% Offline & Local Processing Engine**: Zero server uploads, guaranteeing complete privacy & security.
- **Multi-Tab Workspace**: Tab management with drag/drop upload, close tabs, pin tabs, duplicate tabs, and keyboard shortcuts.
- **Live Sync Engine**: File System Access API & polling sync detector with real-time status indicators (Live Syncing, Updated, Modified timestamp).
- **Universal Format Support**:
  - **PDF Documents**: Clean PDF renderer with page controls, zoom, and text extraction.
  - **Office Files**: Word (`.docx`), Excel (`.xlsx`, `.xls`, `.ods`), PowerPoint (`.pptx` slide parser), CSV/TSV data grid.
  - **Code & Text**: Syntax highlighting for 50+ languages with line numbers, copy code, word wrap toggle, search within code.
  - **Markdown (`.md`)**: Rendered rich preview & raw code split view with GitHub-flavored markdown support.
  - **Databases (`.db`, `.sqlite`, `.sql`, `.accdb`, `.mdb`, `.csv`)**: Interactive table grid, schema inspector, custom SQL query console for SQLite, and binary hex schema analyzer for `.accdb` / `.mdb`.
  - **Media Viewer**: Image viewer with zoom, pan, rotation, EXIF/metadata inspection; Video & Audio player with visualizer & speed control.
  - **Archive Explorer (`.zip`, `.tar`, `.gz`)**: Unpack and browse files directly inside ZIP archives without extracting to disk.
  - **JSON / XML / YAML**: Tree inspector with expandable/collapsible nodes and search filter.
  - **Universal Hex & Byte Inspector**: Fallback hex viewer for any unknown or binary file with byte offsets, ASCII decode, and file type detection.
- **Dark / Light Theme Engine**: Smooth dark mode toggle with system preference detection and localStorage persistence.
- **Sample Files & Demo Preloads**: Built-in interactive sample files for quick exploration (Sample PDF, Code, Markdown, Excel, SQLite DB, Image, etc.).
- **Developer Attribution**: Authored by Suhail Akhtar (https://suhail.top).
