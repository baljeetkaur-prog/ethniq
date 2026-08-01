import fs from "fs";
import path from "path";

export function getLogoBase64() {
  const logoPath = path.join(
    process.cwd(),
    "public",
    "imgs",
    "ethniq-logo-new.png"
  );

  const image = fs.readFileSync(logoPath);

  return `data:image/png;base64,${image.toString("base64")}`;
}