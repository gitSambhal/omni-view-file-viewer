/**
 * @license Apache-2.0
 * Loads the fonts embedded in a .pptx file (ppt/fonts/*.fntdata) so slides
 * render with the author's typefaces. Google Slides and PowerPoint store
 * them as EOT files, usually compressed with MicroType Express.
 */

import type JSZip from 'jszip';
import { eotToTtf } from 'mtx-decompressor';

type Variant = 'regular' | 'bold' | 'italic' | 'boldItalic';
const VARIANTS: Variant[] = ['regular', 'bold', 'italic', 'boldItalic'];

const DESCRIPTORS: Record<Variant, FontFaceDescriptors> = {
  regular: { weight: '400', style: 'normal' },
  bold: { weight: '700', style: 'normal' },
  italic: { weight: '400', style: 'italic' },
  boldItalic: { weight: '700', style: 'italic' },
};

/** True when the bytes start with an EOT header (version 0x00010000, 0x00020001, or 0x00020002). */
function isEot(bytes: Uint8Array): boolean {
  if (bytes.length < 16) return false;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const version = view.getUint32(8, true);
  return view.getUint32(0, true) === bytes.length && (version === 0x00010000 || version === 0x00020001 || version === 0x00020002);
}

/**
 * Register every embedded font with the browser. Returns the family names
 * that loaded. Never throws: a font that fails to decode is skipped.
 */
export async function loadEmbeddedFonts(zip: JSZip, presXml: string): Promise<string[]> {
  if (typeof FontFace === 'undefined') return [];

  const parser = new DOMParser();
  const presDoc = parser.parseFromString(presXml, 'text/xml');
  const entries = Array.from(presDoc.getElementsByTagName('p:embeddedFont'));
  if (entries.length === 0) return [];

  // Map relationship ids to file paths.
  const rels = new Map<string, string>();
  const relsXml = await zip.file('ppt/_rels/presentation.xml.rels')?.async('text');
  if (relsXml) {
    const relsDoc = parser.parseFromString(relsXml, 'text/xml');
    for (const rel of Array.from(relsDoc.getElementsByTagName('Relationship'))) {
      const id = rel.getAttribute('Id');
      const target = rel.getAttribute('Target');
      if (id && target) rels.set(id, target.startsWith('/') ? target.slice(1) : `ppt/${target.replace(/^\.\//, '')}`);
    }
  }

  const loaded = new Set<string>();
  const jobs: Promise<void>[] = [];

  for (const entry of entries) {
    const family = entry.getElementsByTagName('p:font')[0]?.getAttribute('typeface');
    if (!family) continue;
    for (const variant of VARIANTS) {
      const rId = entry.getElementsByTagName(`p:${variant}`)[0]?.getAttribute('r:id');
      const path = rId ? rels.get(rId) : undefined;
      const file = path ? zip.file(path) : null;
      if (!file) continue;
      jobs.push(
        (async () => {
          try {
            const raw = await file.async('uint8array');
            const font = isEot(raw) ? eotToTtf(raw) : raw;
            const face = new FontFace(family, font.slice().buffer as ArrayBuffer, DESCRIPTORS[variant]);
            await face.load();
            document.fonts.add(face);
            loaded.add(family);
          } catch (err) {
            console.warn(`Embedded font "${family}" (${variant}) could not be loaded`, err);
          }
        })()
      );
    }
  }

  await Promise.all(jobs);
  return [...loaded];
}
