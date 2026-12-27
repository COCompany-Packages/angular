import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { UploadableFileType } from '@co-company/angular';

export type FileTypeCategory =
  | 'pdf'
  | 'document'
  | 'spreadsheet'
  | 'presentation'
  | 'image'
  | 'design'
  | 'audio'
  | 'video'
  | 'streaming'
  | 'archive'
  | 'text'
  | 'data'
  | 'code'
  | 'database'
  | 'security'
  | 'email'
  | 'font'
  | 'model3d'
  | 'binary'
  | 'generic';

export interface FileTypeInfo {
  readonly category: FileTypeCategory;
  readonly label: string;
  readonly color: string;
  readonly ariaLabel: string;
}

interface ExtensionEntry {
  readonly category: FileTypeCategory;
  readonly label?: string;
  readonly color?: string;
}

const CATEGORY_COLORS: Readonly<Record<FileTypeCategory, string>> = {
  pdf: '#dc2626',
  document: '#2563eb',
  spreadsheet: '#15803d',
  presentation: '#ea580c',
  image: '#7c3aed',
  design: '#c026d3',
  audio: '#0891b2',
  video: '#e11d48',
  streaming: '#be123c',
  archive: '#b45309',
  text: '#475569',
  data: '#0f766e',
  code: '#4f46e5',
  database: '#0369a1',
  security: '#047857',
  email: '#0284c7',
  font: '#52525b',
  model3d: '#ca8a04',
  binary: '#334155',
  generic: '#64748b',
};

const EXTENSION_MAP: Readonly<Record<string, ExtensionEntry>> = {
  // PDF & publishing
  pdf: { category: 'pdf', label: 'PDF', color: '#dc2626' },
  xps: { category: 'pdf', label: 'XPS', color: '#b91c1c' },
  epub: { category: 'document', label: 'EPUB', color: '#1d4ed8' },
  mobi: { category: 'document', label: 'MOBI', color: '#1e40af' },

  // Office / word processing
  docx: { category: 'document', label: 'DOCX', color: '#2563eb' },
  doc: { category: 'document', label: 'DOC', color: '#2563eb' },
  docm: { category: 'document', label: 'DOCM', color: '#1d4ed8' },
  dotx: { category: 'document', label: 'DOTX', color: '#1d4ed8' },
  odt: { category: 'document', label: 'ODT', color: '#2563eb' },
  rtf: { category: 'document', label: 'RTF', color: '#3b82f6' },
  pages: { category: 'document', label: 'PAGES', color: '#1d4ed8' },

  // Spreadsheets
  xlsx: { category: 'spreadsheet', label: 'XLSX', color: '#15803d' },
  xls: { category: 'spreadsheet', label: 'XLS', color: '#15803d' },
  xlsm: { category: 'spreadsheet', label: 'XLSM', color: '#166534' },
  xlsb: { category: 'spreadsheet', label: 'XLSB', color: '#166534' },
  ods: { category: 'spreadsheet', label: 'ODS', color: '#15803d' },
  csv: { category: 'spreadsheet', label: 'CSV', color: '#0f766e' },
  tsv: { category: 'spreadsheet', label: 'TSV', color: '#0d9488' },
  numbers: { category: 'spreadsheet', label: 'NUM', color: '#15803d' },

  // Presentations
  pptx: { category: 'presentation', label: 'PPTX', color: '#ea580c' },
  ppt: { category: 'presentation', label: 'PPT', color: '#ea580c' },
  pptm: { category: 'presentation', label: 'PPTM', color: '#c2410c' },
  ppsx: { category: 'presentation', label: 'PPSX', color: '#c2410c' },
  odp: { category: 'presentation', label: 'ODP', color: '#ea580c' },
  key: { category: 'presentation', label: 'KEY', color: '#ea580c' },

  // Images (raster & vector)
  png: { category: 'image', label: 'PNG', color: '#7c3aed' },
  jpg: { category: 'image', label: 'JPG', color: '#0284c7' },
  jpeg: { category: 'image', label: 'JPG', color: '#0284c7' },
  jfif: { category: 'image', label: 'JFIF', color: '#0284c7' },
  webp: { category: 'image', label: 'WEBP', color: '#9333ea' },
  gif: { category: 'image', label: 'GIF', color: '#db2777' },
  svg: { category: 'image', label: 'SVG', color: '#d97706' },
  bmp: { category: 'image', label: 'BMP', color: '#6d28d9' },
  ico: { category: 'image', label: 'ICO', color: '#6366f1' },
  avif: { category: 'image', label: 'AVIF', color: '#7e22ce' },
  tif: { category: 'image', label: 'TIFF', color: '#4f46e5' },
  tiff: { category: 'image', label: 'TIFF', color: '#4f46e5' },
  heic: { category: 'image', label: 'HEIC', color: '#8b5cf6' },
  heif: { category: 'image', label: 'HEIF', color: '#8b5cf6' },

  // Design & graphics
  psd: { category: 'design', label: 'PSD', color: '#1d4ed8' },
  ai: { category: 'design', label: 'AI', color: '#ea580c' },
  eps: { category: 'design', label: 'EPS', color: '#c2410c' },
  fig: { category: 'design', label: 'FIG', color: '#a21caf' },
  sketch: { category: 'design', label: 'SKET', color: '#d97706' },
  xd: { category: 'design', label: 'XD', color: '#be185d' },
  indd: { category: 'design', label: 'INDD', color: '#9d174d' },

  // Audio
  mp3: { category: 'audio', label: 'MP3', color: '#0891b2' },
  wav: { category: 'audio', label: 'WAV', color: '#0e7490' },
  ogg: { category: 'audio', label: 'OGG', color: '#0e7490' },
  oga: { category: 'audio', label: 'OGA', color: '#0e7490' },
  m4a: { category: 'audio', label: 'M4A', color: '#06b6d4' },
  aac: { category: 'audio', label: 'AAC', color: '#0891b2' },
  flac: { category: 'audio', label: 'FLAC', color: '#0369a1' },
  opus: { category: 'audio', label: 'OPUS', color: '#0e7490' },
  wma: { category: 'audio', label: 'WMA', color: '#0284c7' },
  aiff: { category: 'audio', label: 'AIFF', color: '#0369a1' },
  mid: { category: 'audio', label: 'MIDI', color: '#0891b2' },
  midi: { category: 'audio', label: 'MIDI', color: '#0891b2' },

  // Video
  mp4: { category: 'video', label: 'MP4', color: '#e11d48' },
  webm: { category: 'video', label: 'WEBM', color: '#be123c' },
  mov: { category: 'video', label: 'MOV', color: '#e11d48' },
  mkv: { category: 'video', label: 'MKV', color: '#9f1239' },
  avi: { category: 'video', label: 'AVI', color: '#be123c' },
  m4v: { category: 'video', label: 'M4V', color: '#e11d48' },
  wmv: { category: 'video', label: 'WMV', color: '#be123c' },
  flv: { category: 'video', label: 'FLV', color: '#9f1239' },
  mpg: { category: 'video', label: 'MPG', color: '#be123c' },
  mpeg: { category: 'video', label: 'MPEG', color: '#be123c' },
  '3gp': { category: 'video', label: '3GP', color: '#e11d48' },
  ogv: { category: 'video', label: 'OGV', color: '#be123c' },
  m2ts: { category: 'video', label: 'M2TS', color: '#9f1239' },

  // Streaming & subtitles
  m3u8: { category: 'streaming', label: 'M3U8', color: '#be123c' },
  mpd: { category: 'streaming', label: 'MPD', color: '#9f1239' },
  vtt: { category: 'streaming', label: 'VTT', color: '#e11d48' },
  srt: { category: 'streaming', label: 'SRT', color: '#e11d48' },
  ass: { category: 'streaming', label: 'ASS', color: '#be123c' },
  sub: { category: 'streaming', label: 'SUB', color: '#be123c' },

  // Archives & packages
  zip: { category: 'archive', label: 'ZIP', color: '#b45309' },
  rar: { category: 'archive', label: 'RAR', color: '#92400e' },
  '7z': { category: 'archive', label: '7Z', color: '#a16207' },
  tar: { category: 'archive', label: 'TAR', color: '#b45309' },
  gz: { category: 'archive', label: 'GZ', color: '#b45309' },
  tgz: { category: 'archive', label: 'TGZ', color: '#92400e' },
  bz2: { category: 'archive', label: 'BZ2', color: '#92400e' },
  xz: { category: 'archive', label: 'XZ', color: '#92400e' },
  iso: { category: 'archive', label: 'ISO', color: '#78350f' },
  apk: { category: 'archive', label: 'APK', color: '#15803d' },
  dmg: { category: 'archive', label: 'DMG', color: '#475569' },

  // Plain text & docs
  txt: { category: 'text', label: 'TXT', color: '#475569' },
  md: { category: 'text', label: 'MD', color: '#334155' },
  mdx: { category: 'text', label: 'MDX', color: '#4f46e5' },
  log: { category: 'text', label: 'LOG', color: '#64748b' },
  rst: { category: 'text', label: 'RST', color: '#475569' },
  tex: { category: 'text', label: 'TEX', color: '#0f766e' },
  nfo: { category: 'text', label: 'NFO', color: '#64748b' },

  // Structured data & config
  json: { category: 'data', label: 'JSON', color: '#0f766e' },
  jsonl: { category: 'data', label: 'JSONL', color: '#0f766e' },
  xml: { category: 'data', label: 'XML', color: '#0d9488' },
  yaml: { category: 'data', label: 'YAML', color: '#0e7490' },
  yml: { category: 'data', label: 'YML', color: '#0e7490' },
  toml: { category: 'data', label: 'TOML', color: '#0f766e' },
  ini: { category: 'data', label: 'INI', color: '#475569' },
  env: { category: 'data', label: 'ENV', color: '#047857' },
  properties: { category: 'data', label: 'PROP', color: '#475569' },
  plist: { category: 'data', label: 'PLIST', color: '#0d9488' },
  parquet: { category: 'data', label: 'PRQT', color: '#0369a1' },
  avro: { category: 'data', label: 'AVRO', color: '#0369a1' },

  // Source code
  ts: { category: 'code', label: 'TS', color: '#2563eb' },
  tsx: { category: 'code', label: 'TSX', color: '#2563eb' },
  js: { category: 'code', label: 'JS', color: '#ca8a04' },
  jsx: { category: 'code', label: 'JSX', color: '#0284c7' },
  mjs: { category: 'code', label: 'MJS', color: '#ca8a04' },
  cjs: { category: 'code', label: 'CJS', color: '#a16207' },
  html: { category: 'code', label: 'HTML', color: '#ea580c' },
  css: { category: 'code', label: 'CSS', color: '#2563eb' },
  scss: { category: 'code', label: 'SCSS', color: '#db2777' },
  sass: { category: 'code', label: 'SASS', color: '#db2777' },
  less: { category: 'code', label: 'LESS', color: '#1d4ed8' },
  sql: { category: 'database', label: 'SQL', color: '#0369a1' },
  py: { category: 'code', label: 'PY', color: '#0284c7' },
  java: { category: 'code', label: 'JAVA', color: '#b45309' },
  kt: { category: 'code', label: 'KT', color: '#7c3aed' },
  go: { category: 'code', label: 'GO', color: '#0891b2' },
  rs: { category: 'code', label: 'RS', color: '#9a3412' },
  c: { category: 'code', label: 'C', color: '#334155' },
  cpp: { category: 'code', label: 'CPP', color: '#1d4ed8' },
  h: { category: 'code', label: 'H', color: '#475569' },
  cs: { category: 'code', label: 'CS', color: '#6d28d9' },
  php: { category: 'code', label: 'PHP', color: '#4f46e5' },
  rb: { category: 'code', label: 'RB', color: '#be123c' },
  sh: { category: 'code', label: 'SH', color: '#15803d' },
  ps1: { category: 'code', label: 'PS1', color: '#1d4ed8' },
  bat: { category: 'code', label: 'BAT', color: '#334155' },
  graphql: { category: 'code', label: 'GQL', color: '#c026d3' },
  proto: { category: 'code', label: 'PROTO', color: '#0f766e' },
  vue: { category: 'code', label: 'VUE', color: '#15803d' },
  svelte: { category: 'code', label: 'SVLT', color: '#ea580c' },

  // Databases & backups
  db: { category: 'database', label: 'DB', color: '#0369a1' },
  sqlite: { category: 'database', label: 'SQLDB', color: '#0369a1' },
  sqlite3: { category: 'database', label: 'SQLDB', color: '#0369a1' },
  mdb: { category: 'database', label: 'MDB', color: '#9f1239' },
  accdb: { category: 'database', label: 'ACCDB', color: '#9f1239' },
  bak: { category: 'database', label: 'BAK', color: '#475569' },
  dump: { category: 'database', label: 'DUMP', color: '#0369a1' },

  // Security, certificates & signatures
  pem: { category: 'security', label: 'PEM', color: '#047857' },
  crt: { category: 'security', label: 'CRT', color: '#047857' },
  cer: { category: 'security', label: 'CER', color: '#047857' },
  pfx: { category: 'security', label: 'PFX', color: '#065f46' },
  p12: { category: 'security', label: 'P12', color: '#065f46' },
  csr: { category: 'security', label: 'CSR', color: '#047857' },
  jks: { category: 'security', label: 'JKS', color: '#065f46' },
  asc: { category: 'security', label: 'ASC', color: '#047857' },
  sig: { category: 'security', label: 'SIG', color: '#065f46' },

  // Email & calendar
  eml: { category: 'email', label: 'EML', color: '#0284c7' },
  msg: { category: 'email', label: 'MSG', color: '#0284c7' },
  mbox: { category: 'email', label: 'MBOX', color: '#0369a1' },
  ics: { category: 'email', label: 'ICS', color: '#2563eb' },
  vcf: { category: 'email', label: 'VCF', color: '#0f766e' },

  // Fonts
  woff: { category: 'font', label: 'WOFF', color: '#52525b' },
  woff2: { category: 'font', label: 'WOFF2', color: '#3f3f46' },
  ttf: { category: 'font', label: 'TTF', color: '#52525b' },
  otf: { category: 'font', label: 'OTF', color: '#3f3f46' },
  eot: { category: 'font', label: 'EOT', color: '#52525b' },

  // CAD & 3D
  dwg: { category: 'model3d', label: 'DWG', color: '#b45309' },
  dxf: { category: 'model3d', label: 'DXF', color: '#ca8a04' },
  stl: { category: 'model3d', label: 'STL', color: '#ca8a04' },
  obj: { category: 'model3d', label: 'OBJ', color: '#a16207' },
  fbx: { category: 'model3d', label: 'FBX', color: '#a16207' },
  gltf: { category: 'model3d', label: 'GLTF', color: '#b45309' },
  glb: { category: 'model3d', label: 'GLB', color: '#b45309' },
  step: { category: 'model3d', label: 'STEP', color: '#ca8a04' },
  iges: { category: 'model3d', label: 'IGES', color: '#ca8a04' },

  // Executables & binaries
  exe: { category: 'binary', label: 'EXE', color: '#334155' },
  msi: { category: 'binary', label: 'MSI', color: '#334155' },
  deb: { category: 'binary', label: 'DEB', color: '#be123c' },
  rpm: { category: 'binary', label: 'RPM', color: '#b91c1c' },
  wasm: { category: 'binary', label: 'WASM', color: '#6d28d9' },
  bin: { category: 'binary', label: 'BIN', color: '#475569' },
};

const MIME_MAP: Readonly<Record<string, ExtensionEntry>> = {
  'application/pdf': { category: 'pdf', label: 'PDF' },
  'application/epub+zip': { category: 'document', label: 'EPUB' },
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': {
    category: 'document',
    label: 'DOCX',
  },
  'application/msword': { category: 'document', label: 'DOC' },
  'application/vnd.oasis.opendocument.text': { category: 'document', label: 'ODT' },
  'application/rtf': { category: 'document', label: 'RTF' },
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': {
    category: 'spreadsheet',
    label: 'XLSX',
  },
  'application/vnd.ms-excel': { category: 'spreadsheet', label: 'XLS' },
  'application/vnd.ms-excel.sheet.macroenabled.12': { category: 'spreadsheet', label: 'XLSM' },
  'application/vnd.oasis.opendocument.spreadsheet': { category: 'spreadsheet', label: 'ODS' },
  'text/csv': { category: 'spreadsheet', label: 'CSV', color: '#0f766e' },
  'text/tab-separated-values': { category: 'spreadsheet', label: 'TSV', color: '#0d9488' },
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': {
    category: 'presentation',
    label: 'PPTX',
  },
  'application/vnd.ms-powerpoint': { category: 'presentation', label: 'PPT' },
  'application/vnd.oasis.opendocument.presentation': { category: 'presentation', label: 'ODP' },
  'image/png': { category: 'image', label: 'PNG', color: '#7c3aed' },
  'image/jpeg': { category: 'image', label: 'JPG', color: '#0284c7' },
  'image/webp': { category: 'image', label: 'WEBP', color: '#9333ea' },
  'image/gif': { category: 'image', label: 'GIF', color: '#db2777' },
  'image/svg+xml': { category: 'image', label: 'SVG', color: '#d97706' },
  'image/bmp': { category: 'image', label: 'BMP' },
  'image/x-icon': { category: 'image', label: 'ICO' },
  'image/vnd.microsoft.icon': { category: 'image', label: 'ICO' },
  'image/avif': { category: 'image', label: 'AVIF' },
  'image/tiff': { category: 'image', label: 'TIFF' },
  'image/heic': { category: 'image', label: 'HEIC' },
  'image/heif': { category: 'image', label: 'HEIF' },
  'image/vnd.adobe.photoshop': { category: 'design', label: 'PSD', color: '#1d4ed8' },
  'application/postscript': { category: 'design', label: 'EPS', color: '#c2410c' },
  'audio/mpeg': { category: 'audio', label: 'MP3' },
  'audio/wav': { category: 'audio', label: 'WAV' },
  'audio/x-wav': { category: 'audio', label: 'WAV' },
  'audio/ogg': { category: 'audio', label: 'OGG' },
  'audio/mp4': { category: 'audio', label: 'M4A' },
  'audio/aac': { category: 'audio', label: 'AAC' },
  'audio/flac': { category: 'audio', label: 'FLAC' },
  'audio/opus': { category: 'audio', label: 'OPUS' },
  'video/mp4': { category: 'video', label: 'MP4' },
  'video/webm': { category: 'video', label: 'WEBM' },
  'video/quicktime': { category: 'video', label: 'MOV' },
  'video/x-matroska': { category: 'video', label: 'MKV' },
  'video/x-msvideo': { category: 'video', label: 'AVI' },
  'video/mp2t': { category: 'video', label: 'TS' },
  'application/vnd.apple.mpegurl': { category: 'streaming', label: 'M3U8' },
  'application/x-mpegurl': { category: 'streaming', label: 'M3U8' },
  'application/dash+xml': { category: 'streaming', label: 'MPD' },
  'text/vtt': { category: 'streaming', label: 'VTT' },
  'application/x-subrip': { category: 'streaming', label: 'SRT' },
  'application/zip': { category: 'archive', label: 'ZIP' },
  'application/x-zip-compressed': { category: 'archive', label: 'ZIP' },
  'application/vnd.rar': { category: 'archive', label: 'RAR' },
  'application/x-7z-compressed': { category: 'archive', label: '7Z' },
  'application/x-tar': { category: 'archive', label: 'TAR' },
  'application/gzip': { category: 'archive', label: 'GZ' },
  'text/plain': { category: 'text', label: 'TXT' },
  'text/markdown': { category: 'text', label: 'MD' },
  'application/json': { category: 'data', label: 'JSON' },
  'application/xml': { category: 'data', label: 'XML' },
  'text/xml': { category: 'data', label: 'XML' },
  'application/yaml': { category: 'data', label: 'YAML' },
  'text/yaml': { category: 'data', label: 'YAML' },
  'text/javascript': { category: 'code', label: 'JS', color: '#ca8a04' },
  'application/javascript': { category: 'code', label: 'JS', color: '#ca8a04' },
  'text/html': { category: 'code', label: 'HTML', color: '#ea580c' },
  'text/css': { category: 'code', label: 'CSS', color: '#2563eb' },
  'application/sql': { category: 'database', label: 'SQL' },
  'application/vnd.sqlite3': { category: 'database', label: 'SQLDB' },
  'application/x-pem-file': { category: 'security', label: 'PEM' },
  'application/x-x509-ca-cert': { category: 'security', label: 'CRT' },
  'application/x-pkcs12': { category: 'security', label: 'P12' },
  'message/rfc822': { category: 'email', label: 'EML' },
  'text/calendar': { category: 'email', label: 'ICS' },
  'text/vcard': { category: 'email', label: 'VCF' },
  'font/woff': { category: 'font', label: 'WOFF' },
  'font/woff2': { category: 'font', label: 'WOFF2' },
  'font/ttf': { category: 'font', label: 'TTF' },
  'font/otf': { category: 'font', label: 'OTF' },
  'model/gltf+json': { category: 'model3d', label: 'GLTF' },
  'model/gltf-binary': { category: 'model3d', label: 'GLB' },
  'model/stl': { category: 'model3d', label: 'STL' },
  'application/wasm': { category: 'binary', label: 'WASM', color: '#6d28d9' },
};

function extractExtension(filename: string): string {
  const clean = (filename || '').split(/[?#]/)[0] ?? '';
  const base = clean.split(/[\\/]/).pop()?.trim().toLowerCase() ?? '';
  if (!base) return '';
  if (base.endsWith('.tar.gz')) return 'tgz';
  const dot = base.lastIndexOf('.');
  if (dot < 0 || dot === base.length - 1) return '';
  return base.slice(dot + 1);
}

function buildInfo(category: FileTypeCategory, label: string, color?: string): FileTypeInfo {
  const normalizedLabel = label.toUpperCase().slice(0, 5) || 'FILE';
  return {
    category,
    label: normalizedLabel,
    color: color ?? CATEGORY_COLORS[category],
    ariaLabel: `${normalizedLabel} file`,
  };
}

/**
 * Predefined, deduplicated `[accept]` lists generated directly from the library's
 * supported extension catalog (`UploadableFileType`).
 */
function buildAcceptList(categories: readonly FileTypeCategory[]): readonly UploadableFileType[] {
  const allowed = new Set<FileTypeCategory>(categories);
  const list: UploadableFileType[] = [];
  for (const [ext, entry] of Object.entries(EXTENSION_MAP)) {
    if (allowed.has(entry.category)) {
      list.push(`.${ext}` as UploadableFileType);
    }
  }
  return list;
}

export const CO_FILE_ACCEPT_PRESETS = {
  pdf: buildAcceptList(['pdf']),
  documents: buildAcceptList(['pdf', 'document']),
  spreadsheets: buildAcceptList(['spreadsheet']),
  presentations: buildAcceptList(['presentation']),
  office: buildAcceptList(['pdf', 'document', 'spreadsheet', 'presentation']),
  images: buildAcceptList(['image']),
  design: buildAcceptList(['design']),
  audio: buildAcceptList(['audio']),
  video: buildAcceptList(['video']),
  streaming: buildAcceptList(['streaming']),
  media: buildAcceptList(['image', 'audio', 'video', 'streaming']),
  archives: buildAcceptList(['archive']),
  text: buildAcceptList(['text']),
  data: buildAcceptList(['data']),
  code: buildAcceptList(['code', 'data', 'text']),
  databases: buildAcceptList(['database']),
  security: buildAcceptList(['security']),
  email: buildAcceptList(['email']),
  fonts: buildAcceptList(['font']),
  models3d: buildAcceptList(['model3d']),
  binaries: buildAcceptList(['binary']),
  all: buildAcceptList([
    'pdf',
    'document',
    'spreadsheet',
    'presentation',
    'image',
    'design',
    'audio',
    'video',
    'streaming',
    'archive',
    'text',
    'data',
    'code',
    'database',
    'security',
    'email',
    'font',
    'model3d',
    'binary',
  ]),
} as const satisfies Readonly<Record<string, readonly UploadableFileType[]>>;

/**
 * Resolves the visual category, badge label, and semantic accent color for any filename/MIME pair.
 * Handles ambiguous extensions (e.g. `.ts` as MPEG-TS video vs TypeScript, `.key` as Keynote vs crypto key).
 */
export function resolveFileTypeInfo(
  filename: string,
  mimeType?: string | null,
): FileTypeInfo {
  const ext = extractExtension(filename);
  const mime = (mimeType ?? '').toLowerCase().split(';')[0]?.trim() ?? '';

  // Disambiguate colliding extensions using MIME type when present
  if (ext === 'ts' && mime === 'video/mp2t') {
    return buildInfo('video', 'TS', '#e11d48');
  }
  if (ext === 'key') {
    if (
      mime.includes('keynote') ||
      mime === 'application/vnd.apple.keynote'
    ) {
      return buildInfo('presentation', 'KEY', '#ea580c');
    }
    if (
      mime.includes('pem') ||
      mime.includes('key') ||
      mime.includes('cert') ||
      mime.includes('pkcs')
    ) {
      return buildInfo('security', 'KEY', '#047857');
    }
    return buildInfo('security', 'KEY', '#047857');
  }

  // Exact extension match
  const byExt = ext ? EXTENSION_MAP[ext] : undefined;
  if (byExt) {
    return buildInfo(byExt.category, byExt.label ?? ext, byExt.color);
  }

  // Exact MIME match
  const byMime = mime ? MIME_MAP[mime] : undefined;
  if (byMime) {
    return buildInfo(byMime.category, byMime.label ?? ext ?? 'FILE', byMime.color);
  }

  // Broad MIME wildcard fallback
  if (mime.startsWith('image/')) return buildInfo('image', ext || 'IMG');
  if (mime.startsWith('audio/')) return buildInfo('audio', ext || 'AUDIO');
  if (mime.startsWith('video/')) return buildInfo('video', ext || 'VIDEO');
  if (mime.startsWith('font/')) return buildInfo('font', ext || 'FONT');
  if (mime.startsWith('model/')) return buildInfo('model3d', ext || '3D');
  if (mime.startsWith('text/')) return buildInfo('text', ext || 'TXT');

  // Unknown extension fallback keeps a crisp truncated extension badge
  return buildInfo('generic', ext || 'FILE');
}

/**
 * Crisp inline SVG document-badge icon (`co-file-icon`) that visually distinguishes
 * every common file type (`PDF`, `PNG`, `JPG`, `CSV`, `XLSX`, `DOCX`, `MP3`, `MP4`, `ZIP`, etc.)
 * with semantic category colors, a mini category glyph, and automatic light/dark sheet styling.
 */
@Component({
  selector: 'co-file-icon',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg
      class="co-file-icon-svg"
      viewBox="0 0 36 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      [attr.role]="resolvedAriaLabel() ? 'img' : null"
      [attr.aria-label]="resolvedAriaLabel() || null"
      [attr.aria-hidden]="resolvedAriaLabel() ? null : 'true'"
      [style.width]="size()"
      [style.height]="heightStyle()"
    >
      <!-- Folded document sheet -->
      <path
        d="M7 2.5H22.5L31 11V35C31 36.6569 29.6569 38 28 38H7C5.34315 38 4 36.6569 4 35V5.5C4 3.84315 5.34315 2.5 7 2.5Z"
        class="co-file-sheet"
      />
      <!-- Folded top-right ear -->
      <path
        d="M22.5 2.5V9C22.5 10.1046 23.3954 11 24.5 11H31L22.5 2.5Z"
        class="co-file-fold"
      />

      <!-- Category micro-glyph in top window -->
      <g class="co-file-glyph" [attr.stroke]="info().color" [attr.fill]="info().color">
        @switch (info().category) {
          @case ('image') {
            <circle cx="11.5" cy="10.2" r="1.4" stroke="none" />
            <path d="M9.5 17L13.5 12.6L16.4 15.6L18.4 13.7L21.5 17H9.5Z" stroke="none" opacity="0.88" />
          }
          @case ('design') {
            <circle cx="12.5" cy="13.8" r="2.6" fill="none" stroke-width="1.35" />
            <rect x="14.6" y="10.5" width="5.2" height="5.2" rx="1" fill="none" stroke-width="1.35" />
          }
          @case ('spreadsheet') {
            <rect x="9.5" y="9" width="12" height="8" rx="1.1" fill="none" stroke-width="1.25" />
            <line x1="9.5" y1="12.8" x2="21.5" y2="12.8" stroke-width="1.1" />
            <line x1="14.8" y1="9" x2="14.8" y2="17" stroke-width="1.1" />
          }
          @case ('presentation') {
            <rect x="9.5" y="9" width="12.5" height="7.5" rx="1.1" fill="none" stroke-width="1.25" />
            <line x1="15.75" y1="16.5" x2="15.75" y2="18.6" stroke-width="1.25" />
            <line x1="12.5" y1="18.6" x2="19" y2="18.6" stroke-width="1.25" stroke-linecap="round" />
          }
          @case ('audio') {
            <rect x="10" y="12.5" width="1.9" height="3.2" rx="0.95" stroke="none" />
            <rect x="13.2" y="9.2" width="1.9" height="8" rx="0.95" stroke="none" />
            <rect x="16.4" y="11" width="1.9" height="5.2" rx="0.95" stroke="none" />
            <rect x="19.6" y="12.8" width="1.9" height="2.8" rx="0.95" stroke="none" />
          }
          @case ('video') {
            <path d="M12.5 9.4L20.2 13.5L12.5 17.6V9.4Z" stroke="none" />
          }
          @case ('streaming') {
            <circle cx="15.5" cy="14" r="1.4" stroke="none" />
            <path d="M12.4 16.5C11.4 15.2 11.4 12.8 12.4 11.5M18.6 11.5C19.6 12.8 19.6 15.2 18.6 16.5" fill="none" stroke-width="1.35" stroke-linecap="round" />
            <path d="M10.2 18C8.6 15.7 8.6 12.3 10.2 10M20.8 10C22.4 12.3 22.4 15.7 20.8 18" fill="none" stroke-width="1.25" stroke-linecap="round" opacity="0.65" />
          }
          @case ('archive') {
            <rect x="14.2" y="7" width="3" height="1.9" rx="0.4" stroke="none" />
            <rect x="12.2" y="9.7" width="3" height="1.9" rx="0.4" stroke="none" />
            <rect x="14.2" y="12.4" width="3" height="1.9" rx="0.4" stroke="none" />
            <rect x="12.2" y="15.1" width="3" height="1.9" rx="0.4" stroke="none" />
          }
          @case ('code') {
            <path d="M12.5 10.2L9.2 13.5L12.5 16.8M18.5 10.2L21.8 13.5L18.5 16.8" fill="none" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" />
            <line x1="16.5" y1="9.2" x2="14.5" y2="17.8" stroke-width="1.3" stroke-linecap="round" />
          }
          @case ('data') {
            <path d="M12.5 9.2C11 9.2 10.6 10 10.6 11.2V12.2C10.6 12.9 10.1 13.4 9.3 13.4C10.1 13.4 10.6 13.9 10.6 14.6V15.6C10.6 16.8 11 17.6 12.5 17.6M18.5 9.2C20 9.2 20.4 10 20.4 11.2V12.2C20.4 12.9 20.9 13.4 21.7 13.4C20.9 13.4 20.4 13.9 20.4 14.6V15.6C20.4 16.8 20 17.6 18.5 17.6" fill="none" stroke-width="1.35" stroke-linecap="round" />
          }
          @case ('database') {
            <ellipse cx="15.5" cy="9.8" rx="5.2" ry="1.8" fill="none" stroke-width="1.3" />
            <path d="M10.3 9.8V16.6C10.3 17.6 12.6 18.4 15.5 18.4C18.4 18.4 20.7 17.6 20.7 16.6V9.8" fill="none" stroke-width="1.3" />
            <path d="M10.3 13.2C10.3 14.2 12.6 15 15.5 15C18.4 15 20.7 14.2 20.7 13.2" fill="none" stroke-width="1.15" />
          }
          @case ('security') {
            <rect x="11" y="12.6" width="9" height="5.8" rx="1.2" fill="none" stroke-width="1.35" />
            <path d="M12.8 12.6V10.8C12.8 9.3 14 8.2 15.5 8.2C17 8.2 18.2 9.3 18.2 10.8V12.6" fill="none" stroke-width="1.35" stroke-linecap="round" />
          }
          @case ('email') {
            <rect x="9.5" y="9.5" width="12.5" height="8" rx="1.2" fill="none" stroke-width="1.3" />
            <path d="M9.8 10.2L15.75 14.2L21.7 10.2" fill="none" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" />
          }
          @case ('font') {
            <text
              x="15.5"
              y="16.4"
              text-anchor="middle"
              stroke="none"
              font-family="Georgia, 'Times New Roman', serif"
              font-weight="700"
              font-size="11.2"
            >Aa</text>
          }
          @case ('model3d') {
            <path d="M15.5 8L21 11.1V16.6L15.5 19.6L10 16.6V11.1L15.5 8Z" fill="none" stroke-width="1.3" stroke-linejoin="round" />
            <path d="M10 11.1L15.5 14.1L21 11.1M15.5 14.1V19.6" fill="none" stroke-width="1.15" stroke-linejoin="round" />
          }
          @case ('pdf') {
            <line x1="9.5" y1="9.8" x2="18.2" y2="9.8" stroke-width="1.5" stroke-linecap="round" />
            <line x1="9.5" y1="13.2" x2="21.5" y2="13.2" stroke-width="1.5" stroke-linecap="round" opacity="0.78" />
            <line x1="9.5" y1="16.6" x2="16.5" y2="16.6" stroke-width="1.5" stroke-linecap="round" opacity="0.6" />
          }
          @default {
            <line x1="9.5" y1="10.2" x2="18" y2="10.2" stroke-width="1.45" stroke-linecap="round" opacity="0.75" />
            <line x1="9.5" y1="13.6" x2="21" y2="13.6" stroke-width="1.45" stroke-linecap="round" opacity="0.58" />
            <line x1="9.5" y1="17" x2="16" y2="17" stroke-width="1.45" stroke-linecap="round" opacity="0.42" />
          }
        }
      </g>

      <!-- Semantic colored extension badge -->
      <rect
        x="1.5"
        y="21.5"
        width="33"
        height="13.2"
        rx="3"
        [attr.fill]="info().color"
      />
      <text
        x="18"
        y="28.3"
        text-anchor="middle"
        dominant-baseline="central"
        fill="#ffffff"
        font-family="var(--co-font-sans, system-ui, -apple-system, sans-serif)"
        font-weight="700"
        [attr.font-size]="fontSize()"
        [attr.letter-spacing]="letterSpacing()"
      >{{ info().label }}</text>
    </svg>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        vertical-align: middle;
        line-height: 1;
      }
      .co-file-icon-svg {
        display: block;
      }
      .co-file-sheet {
        fill: var(--co-surface-layer-1, #ffffff);
        stroke: var(--co-border-strong, #cbd2d9);
        stroke-width: 1.5;
      }
      .co-file-fold {
        fill: var(--co-surface-layer-2, #ecece9);
        stroke: var(--co-border-strong, #cbd2d9);
        stroke-width: 1.3;
        stroke-linejoin: round;
      }
    `,
  ],
})
export class CoFileIcon {
  readonly filename = input<string>('');
  readonly mimeType = input<string | null | undefined>(null);
  readonly size = input<string>('2rem');
  readonly ariaLabel = input<string>('');

  protected readonly info = computed<FileTypeInfo>(() =>
    resolveFileTypeInfo(this.filename(), this.mimeType()),
  );

  protected readonly resolvedAriaLabel = computed(() =>
    this.ariaLabel() ? this.ariaLabel() : '',
  );

  protected readonly heightStyle = computed(() => `calc(${this.size()} * 40 / 36)`);

  protected readonly fontSize = computed(() => {
    const len = this.info().label.length;
    if (len >= 5) return '6.3';
    if (len === 4) return '7.4';
    return '8.6';
  });

  protected readonly letterSpacing = computed(() => {
    const len = this.info().label.length;
    if (len >= 5) return '0';
    if (len === 4) return '0.01em';
    return '0.03em';
  });
}
