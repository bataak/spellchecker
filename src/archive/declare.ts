type Rule = readonly [RegExp, string];

const RULES: readonly Rule[] = [
  [/(<\?xml\b[^>]*?\bencoding\s*=\s*["'])[^"']*(["'])/gi, "$1UTF-8$2"],
  [/(<meta\b[^>]*?\bcharset\s*=\s*["']?)[\w:.-]+/gi, "$1utf-8"],
  [/(@charset\s+["'])[^"']*(["'])/gi, "$1UTF-8$2"],
  [/(\\usepackage\s*\[)[^\]]*(\]\s*\{inputenc\})/g, "$1utf8$2"],
  [/(\\inputencoding\s*\{)[^}]*(\})/g, "$1utf8$2"],
  [/^(%\s*!TEX\s+encoding\s*=\s*).*$/gim, "$1UTF-8"],
];

export function declareUtf8(text: string): string {
  let out = text;
  for (const [pattern, replacement] of RULES)
    out = out.replace(pattern, replacement);
  return out;
}
