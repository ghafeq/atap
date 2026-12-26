/**
 * A shop melts into a shield, and the shield into the Atap logo: what Atap insures, what it gives, who it is.
 * Each drawing gets soft and small, and the filter gives the soft shapes one hard edge again, so they flow together like a liquid.
 * After https://60fps.design/shots/recollect-icon-morph-animation. All times are in splash.css.
 */
export function SplashLogo() {
  return (
    <div className="splash-logo">
      <svg className="splash-shape" data-shape="shop" viewBox="0 0 560 560">
        <path className="splash-ink" d="M92 250h376v226a24 24 0 0 1-24 24H116a24 24 0 0 1-24-24z" />
        <path className="splash-light" d="M306 344h98v156h-98zM148 344h110v92H148z" />
        <path className="splash-ink splash-awning" d="M118 60h324l78 178a60 60 0 0 1-120 6 60 60 0 0 1-120 0 60 60 0 0 1-120 0 60 60 0 0 1-120-6z" />
      </svg>
      <svg className="splash-shape" data-shape="shield" viewBox="0 0 560 560">
        <path className="splash-ink" d="M280 30 492 108v164c0 122-86 210-212 258C154 482 68 394 68 272V108z" />
        <path className="splash-tick" d="m184 284 68 68 128-136" />
      </svg>
      <img className="splash-shape" data-shape="logo" src="/icon.svg" alt="" width={560} height={560} fetchPriority="high" />
      <svg className="splash-filter">
        <filter id="splash-liquid" x="-25%" y="-25%" width="150%" height="150%" colorInterpolationFilters="sRGB">
          <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8" />
        </filter>
      </svg>
    </div>
  );
}
