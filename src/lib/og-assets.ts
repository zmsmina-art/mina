import { readFile } from "node:fs/promises";
import path from "node:path";
const fonts = new Map<string, Promise<ArrayBuffer>>();
export function loadOgFont(
  name:
    | "cormorant-regular.ttf"
    | "cormorant-semibold.ttf"
    | "cormorant-italic.ttf"
    | "dm-sans-black.ttf",
) {
  let font = fonts.get(name);
  if (!font) {
    font = readFile(path.join(process.cwd(), "public", "fonts", name)).then(
      (data) => Uint8Array.from(data).buffer,
    );
    fonts.set(name, font);
  }
  return font;
}
let portrait: Promise<string> | undefined;
export function loadOgPortrait() {
  return (portrait ??= readFile(
    path.join(process.cwd(), "public", "headshot.jpg"),
  ).then((data) => `data:image/jpeg;base64,${data.toString("base64")}`));
}
