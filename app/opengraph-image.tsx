import { ImageResponse } from "next/og";

export const alt = "Atap, a demo for buying small business insurance online";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// ImageResponse cannot read CSS variables or oklch, so these are the light values of the kit as hex.
// Change them here when packages/color changes.
const colors = {
  page: "#ffffff", // --color-surface-page
  brand: "#005d5d", // --color-text-brand
  primary: "#161616", // --color-text-primary
  secondary: "#525252", // --color-text-secondary
};

/** The picture that chat apps and social networks show beside a shared link. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 96,
          background: colors.page,
          color: colors.primary,
        }}
      >
        {/* The roof of app/icon.svg, without the wall behind it. */}
        <svg width="210" height="135" viewBox="0 200 560 360">
          <path
            fill={colors.brand}
            d="M0 453 108 312h151l86-112h169l46 60v224L386.5 258 312 355.5 467.5 560H295L150 371 4 560H0z"
          />
        </svg>
        <div style={{ marginTop: 24, fontSize: 144, lineHeight: 1.1, letterSpacing: "-0.03em", color: colors.brand }}>Atap</div>
        <div style={{ marginTop: 16, fontSize: 48, lineHeight: 1.25 }}>Business insurance, from quote to policy</div>
        <div style={{ marginTop: 24, fontSize: 30, lineHeight: 1.4, color: colors.secondary }}>
          A demo with fictional data. No real insurance is sold.
        </div>
      </div>
    ),
    size,
  );
}
