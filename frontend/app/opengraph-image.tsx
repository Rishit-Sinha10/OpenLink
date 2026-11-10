import { ImageResponse } from "next/og";

export const alt =
  "OpenLink: one gateway for Gemini and Sarvam.";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#f7f6f3",
          color: "#101319",
          padding: "64px 72px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div
            style={{
              width: "38px",
              height: "38px",
              borderRadius: "8px",
              background: "#101319",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "14px",
              fontWeight: 600,
            }}
          >
            OL
          </div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 600,
              letterSpacing: "-0.02em",
            }}
          >
            OpenLink
          </div>
          <div
            style={{
              marginLeft: "auto",
              display: "flex",
              gap: "10px",
              fontSize: "14px",
              color: "#565b66",
            }}
          >
            <span>Open source</span>
            <span style={{ color: "#c9d6ff" }}>/</span>
            <span>MIT licensed</span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "56px",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "22px",
              maxWidth: "620px",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                fontSize: "68px",
                fontWeight: 600,
                lineHeight: 1.02,
                letterSpacing: "-0.055em",
              }}
            >
              One gateway.
              <br />
              <span style={{ color: "#2557ff" }}>Gemini and Sarvam.</span>
            </div>
            <div
              style={{
                display: "flex",
                fontSize: "21px",
                lineHeight: 1.55,
                color: "#565b66",
                maxWidth: "560px",
              }}
            >
              Open-source TypeScript gateway. One endpoint, request validation,
              and per-key limits.
            </div>
          </div>

          <div
            style={{
              width: "380px",
              borderRadius: "14px",
              background: "#0b0e14",
              border: "1px solid #232a36",
              padding: "22px",
              display: "flex",
              flexDirection: "column",
              gap: "15px",
              color: "#c9d1d9",
              fontSize: "14px",
              fontFamily: "monospace",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                borderBottom: "1px solid #232a36",
                paddingBottom: "13px",
                color: "#8b949e",
                fontSize: "12px",
              }}
            >
              <span>request.ts</span>
              <span style={{ color: "#3fb950" }}>200 OK</span>
            </div>
            <span>
              <span style={{ color: "#ff7b72" }}>await</span> fetch(
              <span style={{ color: "#a5d6a7" }}>&quot;/generate&quot;</span>,
            </span>
            <span style={{ paddingLeft: "16px" }}>
              provider:{" "}
              <span style={{ color: "#a5d6a7" }}>&quot;gemini&quot;</span>,
            </span>
            <span style={{ paddingLeft: "16px" }}>
              prompt:{" "}
              <span style={{ color: "#a5d6a7" }}>&quot;Summarize...&quot;</span>
            </span>
            <span>)</span>
            <div
              style={{
                marginTop: "4px",
                borderTop: "1px solid #232a36",
                paddingTop: "13px",
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                fontSize: "12px",
              }}
            >
              <span style={{ color: "#8b949e" }}>
                {"{ provider, model, content }"}
              </span>
              <span style={{ color: "#2557ff" }}>normalized response</span>
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "26px",
            borderTop: "1px solid rgba(16,19,25,0.1)",
            paddingTop: "24px",
            fontSize: "15px",
            color: "#565b66",
          }}
        >
          <span style={{ display: "flex", alignItems: "center", gap: "9px" }}>
            <span
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "999px",
                background: "#2557ff",
              }}
            />
            POST /api/v1/generate
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: "9px" }}>
            <span
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "999px",
                background: "#1d4ed8",
              }}
            />
            Gemini
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: "9px" }}>
            <span
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "999px",
                background: "#b45309",
              }}
            />
            Sarvam
          </span>
        </div>
      </div>
    ),
    size,
  );
}
