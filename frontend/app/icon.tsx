import { ImageResponse } from "next/og";

export const size = {
  width: 64,
  height: 64,
};
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#101319",
          color: "#ffffff",
          borderRadius: "13px",
          fontSize: "24px",
          fontWeight: 600,
          letterSpacing: "-0.04em",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        OL
        <div
          style={{
            position: "absolute",
            right: "8px",
            bottom: "8px",
            width: "7px",
            height: "7px",
            borderRadius: "2px",
            background: "#2557ff",
          }}
        />
      </div>
    ),
    size,
  );
}
