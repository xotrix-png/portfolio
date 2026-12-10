import styles from "./Process.module.css";

/**
 * Hand-drawn sketches copied from the kit mockup `SK` constant.
 * Labels stay Latin in both languages.
 */
export function ProcessSketch({ step }: { step: string }) {
  return (
    <svg
      className={styles.svg}
      viewBox="0 0 456 200"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden
    >
      {step === "01" ? <SketchIntro /> : null}
      {step === "02" ? <SketchConcept /> : null}
      {step === "03" ? <SketchDesign /> : null}
      {step === "04" ? <SketchDev /> : null}
      {step === "05" ? <SketchLaunch /> : null}
    </svg>
  );
}

function SketchIntro() {
  return (
    <>
      <path
        className={styles.s}
        d="M120 40 h150 a12 12 0 0 1 12 12 v34 a12 12 0 0 1 -12 12 h-104 l-20 18 v-18 h-26 a12 12 0 0 1 -12 -12 v-34 a12 12 0 0 1 12 -12z"
      />
      <path className={styles.s} d="M134 62 H250 M134 76 H210" opacity={0.55} />
      <path
        className={styles.a}
        d="M196 112 h128 a12 12 0 0 1 12 12 v26 a12 12 0 0 1 -12 12 h-18 v16 l-18 -16 h-92 a12 12 0 0 1 -12 -12 v-26 a12 12 0 0 1 12 -12z"
      />
      <path className={styles.a} d="M212 137 H300" opacity={0.6} />
    </>
  );
}

function SketchConcept() {
  return (
    <>
      <rect className={styles.s} x="96" y="34" width="134" height="100" />
      <path
        className={styles.s}
        d="M108 120 L144 80 L166 102 L186 86 L218 120"
        opacity={0.6}
      />
      <text x="252" y="100" className={styles.aa}>
        Aa
      </text>
      <circle className={styles.f} cx="262" cy="150" r="11" />
      <circle className={styles.f} cx="292" cy="150" r="11" opacity={0.35} />
      <circle className={styles.fa} cx="322" cy="150" r="11" />
    </>
  );
}

function SketchDesign() {
  return (
    <>
      <rect className={styles.s} x="86" y="36" width="210" height="130" />
      <path
        className={styles.s}
        d="M102 66 H210"
        opacity={0.8}
        style={{ strokeWidth: 5 }}
      />
      <path
        className={styles.s}
        d="M102 84 H180"
        opacity={0.8}
        style={{ strokeWidth: 5 }}
      />
      <path className={styles.s} d="M102 112 H200 M102 124 H186" opacity={0.45} />
      <rect className={styles.a} x="94" y="56" width="124" height="38" />
      <rect className={styles.s} x="318" y="36" width="58" height="130" rx="9" />
      <path
        className={styles.s}
        d="M330 62 H364"
        opacity={0.8}
        style={{ strokeWidth: 3 }}
      />
      <path
        className={styles.s}
        d="M330 82 H362 M330 92 H354"
        opacity={0.45}
      />
    </>
  );
}

function SketchDev() {
  return (
    <>
      <text x="96" y="118" className={styles.code}>
        {"</>"}
      </text>
      <path className={styles.s} d="M232 40 V164 H372" opacity={0.45} />
      <path className={styles.a} d="M232 164 C282 164 292 40 372 40" />
      <circle className={styles.fa} cx="232" cy="164" r="3.5" />
      <circle className={styles.fa} cx="372" cy="40" r="3.5" />
    </>
  );
}

function SketchLaunch() {
  return (
    <>
      <rect className={styles.s} x="92" y="36" width="190" height="118" rx="4" />
      <path className={styles.s} d="M76 166 H298" />
      <rect
        className={styles.s}
        x="108"
        y="52"
        width="158"
        height="22"
        rx="11"
        opacity={0.7}
      />
      <circle className={styles.fa} cx="124" cy="63" r="4" />
      <text x="136" y="66.5" className={styles.url}>
        your-site.com
      </text>
      <path className={styles.s} d="M110 98 H230 M110 112 H200" opacity={0.45} />
      <rect className={styles.s} x="312" y="56" width="52" height="110" rx="9" />
      <path className={styles.s} d="M324 82 H352 M324 92 H346" opacity={0.45} />
    </>
  );
}
