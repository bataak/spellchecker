const utf8 = new TextDecoder("utf-8");
const encoder = new TextEncoder();

type Order = "le" | "be" | null;

function byteOrder(bytes: Uint8Array): Order {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return "le";
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return "be";
  return null;
}

export function decodeXml(bytes: Uint8Array): string {
  const order = byteOrder(bytes);
  return order === null
    ? utf8.decode(bytes)
    : new TextDecoder(order === "le" ? "utf-16le" : "utf-16be").decode(
        bytes.subarray(2),
      );
}

export function encodeXml(text: string, like?: Uint8Array): Uint8Array {
  const order = like === undefined ? null : byteOrder(like);
  if (order === null) return encoder.encode(text);
  const out = new Uint8Array(2 + text.length * 2);
  const view = new DataView(out.buffer);
  view.setUint16(0, 0xfeff, order === "le");
  for (let i = 0; i < text.length; i++)
    view.setUint16(2 + i * 2, text.charCodeAt(i), order === "le");
  return out;
}
