import { ImageResponse } from "next/og";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "linear-gradient(145deg, #8B6CF6, #5C3FD6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Dumbbell */}
      <div style={{ display: "flex", alignItems: "center" }}>
        {/* Left weight */}
        <div
          style={{
            width: 80,
            height: 210,
            background: "white",
            borderRadius: 20,
          }}
        />
        {/* Bar */}
        <div
          style={{
            width: 260,
            height: 44,
            background: "white",
            borderRadius: 22,
          }}
        />
        {/* Right weight */}
        <div
          style={{
            width: 80,
            height: 210,
            background: "white",
            borderRadius: 20,
          }}
        />
      </div>
    </div>,
    { ...size }
  );
}
