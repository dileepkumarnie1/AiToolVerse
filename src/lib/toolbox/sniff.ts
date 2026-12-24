/**
 * What a file is, read from its first bytes ("magic numbers"), never from its
 * name or the browser's guess. A PNG renamed to .pdf is still a PNG.
 */
export type FileKind = 'pdf' | 'png' | 'jpeg' | 'webp' | 'gif' | 'mp4' | 'mov' | 'webm' | 'm4a' | 'mp3' | 'wav' | 'ogg' | 'flac' | 'aac' | 'unknown';

const startsWith = (b: Uint8Array, sig: number[], at = 0) => sig.every((v, i) => b[at + i] === v);
const ascii = (s: string) => [...s].map((c) => c.charCodeAt(0));

export function sniff(bytes: Uint8Array): FileKind {
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'png';
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return 'jpeg';
  if (startsWith(bytes, ascii('RIFF')) && startsWith(bytes, ascii('WEBP'), 8)) return 'webp';
  if (startsWith(bytes, ascii('GIF87a')) || startsWith(bytes, ascii('GIF89a'))) return 'gif';
  // Video (D24): an ISO media box "ftyp" (QuickTime when its brand is "qt  "), or a Matroska/WebM header.
  // An ftyp brand of "M4A " or "M4B " is sound only (D22 batch 8).
  if (startsWith(bytes, ascii('ftyp'), 4)) {
    if (startsWith(bytes, ascii('qt  '), 8)) return 'mov';
    return startsWith(bytes, ascii('M4A '), 8) || startsWith(bytes, ascii('M4B '), 8) ? 'm4a' : 'mp4';
  }
  if (startsWith(bytes, [0x1a, 0x45, 0xdf, 0xa3])) return 'webm';
  // Sound files (D22 batch 8). MP3 starts with an ID3 tag or an MPEG frame header (11 sync bits, layer bits set);
  // raw AAC (ADTS) has the same sync bits with the layer bits clear.
  if (startsWith(bytes, ascii('RIFF')) && startsWith(bytes, ascii('WAVE'), 8)) return 'wav';
  if (startsWith(bytes, ascii('OggS'))) return 'ogg';
  if (startsWith(bytes, ascii('fLaC'))) return 'flac';
  if (startsWith(bytes, ascii('ID3'))) return 'mp3';
  if (bytes.length > 1 && bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0) return (bytes[1] & 0x06) === 0 ? 'aac' : 'mp3';
  // The PDF header may follow a little junk; readers accept it within the first 1 KB.
  const head = bytes.subarray(0, 1024);
  const sig = ascii('%PDF-');
  for (let i = 0; i + sig.length <= head.length; i++) if (startsWith(head, sig, i)) return 'pdf';
  return 'unknown';
}

export const KIND_LABEL: Record<Exclude<FileKind, 'unknown'>, string> = {
  pdf: 'a PDF',
  png: 'a PNG image',
  jpeg: 'a JPEG image',
  webp: 'a WebP image',
  gif: 'a GIF image',
  mp4: 'an MP4 video',
  mov: 'a QuickTime (MOV) video',
  webm: 'a WebM or MKV video',
  m4a: 'an M4A sound file',
  mp3: 'an MP3 sound file',
  wav: 'a WAV sound file',
  ogg: 'an Ogg sound file',
  flac: 'a FLAC sound file',
  aac: 'an AAC sound file',
};

/** "x.pdf" is a PNG image, not a PDF. / "x.pdf" is not a PDF. */
export function notA(name: string, kind: FileKind, wanted: string): string {
  return kind === 'unknown' ? `"${name}" is not ${wanted}.` : `"${name}" is ${KIND_LABEL[kind]}, not ${wanted}.`;
}
