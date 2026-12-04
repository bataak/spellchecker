const ooxml = "http://schemas.openxmlformats.org/";
const strict = "http://purl.oclc.org/ooxml/";
const odf = "urn:oasis:names:tc:opendocument:xmlns:";
const names = new Map<string, string>();
for (const [family, prefix] of [
  ["wordprocessingml", "w"],
  ["drawingml", "a"],
  ["presentationml", "p"],
] as const) {
  names.set(ooxml + family + "/2006/main", prefix);
  names.set(strict + family + "/main", prefix);
}
for (const [suffix, prefix] of [
  ["drawing", "draw"],
  ["svg-compatible", "svg"],
  ["text", "text"],
  ["office", "office"],
  ["style", "style"],
] as const)
  names.set(odf + suffix + ":1.0", prefix);
names.set(ooxml + "officeDocument/2006/relationships", "r");
names.set(strict + "officeDocument/relationships", "r");
names.set(ooxml + "package/2006/relationships", "rels");
names.set(ooxml + "markup-compatibility/2006", "mc");
names.set(ooxml + "drawingml/2006/chart", "c");

export interface NamespaceMap {
  readonly prefixes: ReadonlyMap<string, string>;
  readonly office: boolean;
}

export const EMPTY_NAMESPACES: NamespaceMap = {
  prefixes: new Map(),
  office: false,
};

const ATTRIBUTE = /([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;

export function attributes(raw: string) {
  return raw.matchAll(ATTRIBUTE);
}

export function declarations(raw: string, scope: NamespaceMap): NamespaceMap {
  if (!raw.includes("xmlns")) return scope;
  const prefixes = new Map(scope.prefixes);
  let office = scope.office;
  for (const [, name, double, single] of attributes(raw)) {
    if (!name || (name !== "xmlns" && !name.startsWith("xmlns:"))) continue;
    const prefix = name.slice(6);
    const namespace = names.get((double ?? single)!);
    if (namespace !== undefined) office = true;
    prefixes.set(prefix, namespace ?? "{" + (double ?? single) + "}");
  }
  return { prefixes, office };
}

export function canonical(
  raw: string,
  scope: NamespaceMap,
  attribute = false,
): string {
  if (!scope.office) return raw;
  const colon = raw.indexOf(":");
  if (colon < 0 && attribute) return raw;
  const prefix = colon < 0 ? "" : raw.slice(0, colon);
  const standard = scope.prefixes.get(prefix);
  return standard === undefined ? raw : standard + ":" + raw.slice(colon + 1);
}
