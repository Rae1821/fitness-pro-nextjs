import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Home screen icon for iPhones: the logo on a dark tile
export default function AppleIcon() {
  const logo = readFileSync(
    join(process.cwd(), "public/assets/images/logo.svg"),
  );
  // Drawn in the default emerald to match the app
  const tinted = logo.toString().replaceAll("#FF5722", "#34D399");
  const src = `data:image/svg+xml;base64,${Buffer.from(tinted).toString("base64")}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0d0d12",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} width={124} height={124} alt='' />
      </div>
    ),
    size,
  );
}
