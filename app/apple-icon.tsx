import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "#f4602f",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 40,
      }}
    >
      {/* Dumbbell */}
      <div style={{ display: "flex", alignItems: "center" }}>
        <div
          style={{
            width: 28,
            height: 74,
            background: "#17171a",
            borderRadius: 7,
          }}
        />
        <div
          style={{
            width: 92,
            height: 16,
            background: "#17171a",
            borderRadius: 8,
          }}
        />
        <div
          style={{
            width: 28,
            height: 74,
            background: "#17171a",
            borderRadius: 7,
          }}
        />
      </div>
    </div>,
    { ...size }
  );
}
