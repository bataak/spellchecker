function utf16(bytes: Uint8Array): "utf-16le" | "utf-16be" | null {
  if (
    (bytes[0] === 0xff && bytes[1] === 0xfe) ||
    (bytes[0] === 0x3c && bytes[1] === 0)
  )
    return "utf-16le";
  if (
    (bytes[0] === 0xfe && bytes[1] === 0xff) ||
    (bytes[0] === 0 && bytes[1] === 0x3c)
  )
    return "utf-16be";
  return null;
}

export function decodeXml(bytes: Uint8Array): string {
  return new TextDecoder(utf16(bytes) ?? "utf-8").decode(bytes);
}

export function encodeXml(xml: string, original: Uint8Array): Uint8Array {
  const encoding = utf16(original);
  if (!encoding) return new TextEncoder().encode(xml);
  const bom = original[0] === 0xff || original[0] === 0xfe;
  const bytes = new Uint8Array((xml.length + Number(bom)) * 2);
  const view = new DataView(bytes.buffer);
  if (bom) bytes.set(original.subarray(0, 2));
  for (let i = 0; i < xml.length; i++) {
    view.setUint16(
      (i + Number(bom)) * 2,
      xml.charCodeAt(i),
      encoding === "utf-16le",
    );
  }
  return bytes;
}
