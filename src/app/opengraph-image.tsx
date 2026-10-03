import { ImageResponse } from "next/og";
import { getProfile } from "@/lib/content";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Portfolio";

export default function OpengraphImage() {
  const profile = getProfile();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "#f9f9f9",
          color: "#262626",
        }}
      >
        <div style={{ fontSize: 28, color: "#fa5d19", marginBottom: 20 }}>[ PORTFOLIO ]</div>
        <div style={{ fontSize: 84, fontWeight: 600, letterSpacing: -3 }}>{profile.name}</div>
        <div style={{ fontSize: 40, color: "#fa5d19", marginTop: 8 }}>{profile.role}</div>
      </div>
    ),
    size,
  );
}
