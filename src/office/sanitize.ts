const INVISIBLE =
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u2028\u2029]/g;

const CONTROL_SPACE = /[\u000B\u000C]/g;
const CONTROL_INVALID = /[\u0000-\u0008\u000E-\u001F\uFFFE\uFFFF]/g;

export function dropControls(text: string): string {
  return text.replace(CONTROL_SPACE, " ").replace(CONTROL_INVALID, "");
}

export function stripInvisible(text: string): string {
  return text.replace(INVISIBLE, "");
}

export function xmlText(value: string): string {
  return dropControls(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function xmlAttr(value: string): string {
  return xmlText(value).replace(/"/g, "&quot;");
}

export function verbatimText(text: string, prefix = "text"): string {
  const qname = prefix || "text";
  const namespace = prefix
    ? ""
    : ' xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"';
  return xmlText(text)
    .replace(/\t/g, "<" + qname + ":tab" + namespace + "/>")
    .replace(/^ +| {2,}/g, (spaces, at: number) => {
      const lead = at === 0 ? 0 : 1;
      const count = spaces.length - lead;
      const attribute = count > 1 ? " " + qname + ':c="' + count + '"' : "";
      return (
        " ".repeat(lead) + "<" + qname + ":s" + namespace + attribute + "/>"
      );
    });
}
