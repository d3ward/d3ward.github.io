/**
 * The About page "lab": the hero is an empty separatory funnel labelled
 * d3, with the whole stack floating around it. Scrolling brews the stack
 * into it and drips the timeline into existence.
 *
 * It is scroll-*triggered*, not scroll-scrubbed: the first scroll down
 * plays the whole sequence on its own clock (~2.6s), so nobody has to
 * scroll through a long pinned section. Scrolling back to the very top
 * plays it in reverse, so it can be watched again. Artwork positions are
 * in the hero SVG's own coordinates (viewBox 514×457).
 *
 * (The funnel drawing itself in on load is a CSS animation of --draw.)
 *
 *   stopper the stopper pops off… (and goes back on after the pour)
 *   pour    every icon arcs into the mouth, nearest first
 *   fill    the liquid rises, turning the label white as it covers it
 *   valve   the tap at the bottom turns open
 *   drip    a drop swells at the tip…
 *   fall    …and falls along the stream to the top of the timeline.
 */

const FUNNEL = {
  mouth: { x: 257, y: 116 },
  /** Where the logo sits as the label, and its scale there. */
  label: { x: 257, y: 250, scale: 0.42 },
  /** Bottom of the stem: the stream starts here. */
  tip: { x: 257, y: 400 },
  stopperPivot: { x: 257, y: 113 },
  valvePivot: { x: 257, y: 358 },
  /** Liquid surface: below the tip (empty) → base of the neck (full). */
  levelEmpty: 406,
  levelFull: 168,
};

/** Fixed offset of the group the icons live in. */
const ICONS_OFFSET = { x: 11.425, y: 8.15 };

const DURATION = { forward: 2400, reverse: 1200 };

/** Progress windows (0–1) for each beat. */
const BEATS = {
  stopperOff: [0, 0.08],
  pour: [0.04, 0.5],
  fill: [0.06, 0.56],
  stopperOn: [0.54, 0.62],
  valve: [0.6, 0.68],
  drip: [0.64, 0.74],
  fall: [0.76, 1],
} as const;
const POUR_EACH = 0.12;

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const within = ([from, to]: readonly [number, number], p: number) =>
  clamp((p - from) / (to - from));
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Half-width of the funnel's silhouette at height y (0 = nothing there). */
function funnelHalfWidth(y: number): number {
  if (y < 100 || y > 404) return 0;
  if (y < 150) return 18; // stopper and neck
  if (y > 340) return y > 350 && y < 366 ? 32 : 10; // stem (wider at the tap)
  return 80 * Math.sqrt(Math.max(0, 1 - ((y - 245) / 98) ** 2)) + 8;
}

export function initLab(): () => void {
  const lab = document.getElementById("lab");
  const svg = document.querySelector<SVGSVGElement>("#Main");
  const logo = document.querySelector<SVGPathElement>("#Logo");
  const liquid = document.querySelector<SVGGElement>("#Liquid");
  const stopper = document.querySelector<SVGElement>("#Stopper");
  const valve = document.querySelector<SVGGElement>("#Stopcock");
  const drop = document.querySelector<SVGCircleElement>("#FlaskDrop");
  const stream = document.querySelector<SVGPathElement>("#StreamPath");
  const streamDrop = document.querySelector<SVGCircleElement>("#StreamDrop");
  const track = document.querySelector<HTMLElement>(".timeline-track");
  if (
    !lab ||
    !svg ||
    !logo ||
    !liquid ||
    !stopper ||
    !valve ||
    !drop ||
    !stream ||
    !streamDrop ||
    !track
  ) {
    return () => {};
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Each icon's trip: from its own centre to the mouth. getBBox ignores
  // CSS transforms, so this is stable while the icons float. Icons that
  // would sit on the funnel are nudged sideways to rest just outside it
  // (--rx, picked up by the CSS translate).
  const icons = [...svg.querySelectorAll<SVGGraphicsElement>("#Icons .float")]
    .map((el) => {
      const box = el.getBBox();
      const cx = box.x + box.width / 2 + ICONS_OFFSET.x;
      const cy = box.y + box.height / 2 + ICONS_OFFSET.y;
      const half = Math.max(
        funnelHalfWidth(cy - box.height / 2),
        funnelHalfWidth(cy),
        funnelHalfWidth(cy + box.height / 2),
      );
      const centre = FUNNEL.mouth.x;
      const clear = half + box.width / 2 + 6;
      let rx = 0;
      if (half > 0 && Math.abs(cx - centre) < clear) {
        rx = (cx < centre ? centre - clear : centre + clear) - cx;
      }
      el.style.setProperty("--rx", `${rx}px`);
      // The trip is a curve that swings wide of the glass and up over the
      // mouth before dropping in, so nothing seems to pass through it.
      const sx = cx + rx;
      const side = sx < FUNNEL.mouth.x ? -1 : 1;
      return {
        el,
        cx,
        cy,
        dx: FUNNEL.mouth.x - cx,
        dy: FUNNEL.mouth.y - cy,
        sx,
        ctrl: {
          x:
            FUNNEL.mouth.x +
            side * Math.max(Math.abs(sx - FUNNEL.mouth.x), 150),
          y: Math.min(cy, FUNNEL.mouth.y) - 90,
        },
      };
    })
    .sort((a, b) => Math.hypot(a.dx, a.dy) - Math.hypot(b.dx, b.dy));

  const logoBox = logo.getBBox();
  const logoParent = (
    logo.parentNode as SVGGElement
  ).transform.baseVal.consolidate()?.matrix;
  const logoCentre = {
    x: logoBox.x + logoBox.width / 2 + (logoParent?.e ?? 0),
    y: logoBox.y + logoBox.height / 2 + (logoParent?.f ?? 0),
  };
  const labelHeight = logoBox.height * FUNNEL.label.scale;
  // Sit the logo on the funnel as its label, for good.
  logo.style.translate = `${FUNNEL.label.x - logoCentre.x}px ${FUNNEL.label.y - logoCentre.y}px`;
  logo.style.scale = String(FUNNEL.label.scale);

  let streamLength = 0;
  let unit = 1; // screen px per SVG unit

  /**
   * Lay the stream, in the section's coordinates, from the funnel tip to
   * the section's bottom edge (= top of the timeline track). Re-run on
   * scroll and resize so it stays attached as the layout shifts.
   */
  function measure() {
    const ctm = svg!.getScreenCTM();
    if (!ctm) return;
    unit = ctm.a;
    const labBox = lab!.getBoundingClientRect();
    // Start a touch inside the tip so the stream reads as coming out of it.
    const tip = new DOMPoint(FUNNEL.tip.x, FUNNEL.tip.y - 3).matrixTransform(
      ctm,
    );
    const trackBox = track!.getBoundingClientRect();
    const x0 = tip.x - labBox.left;
    const y0 = tip.y - labBox.top;
    const x1 = trackBox.left + trackBox.width / 2 - labBox.left;
    const y1 = labBox.height;
    stream!.setAttribute(
      "d",
      Math.abs(x1 - x0) < 2
        ? `M${x0} ${y0} V${y1}`
        : `M${x0} ${y0} C${x0} ${y0 + (y1 - y0) * 0.55} ${x1} ${y0 + (y1 - y0) * 0.45} ${x1} ${y1}`,
    );
    streamLength = stream!.getTotalLength();
    stream!.style.strokeDasharray = `${streamLength}`;
  }

  function render(p: number) {
    svg!.classList.toggle("is-brewing", p > 0);

    const fill = smooth(within(BEATS.fill, p));
    const level =
      FUNNEL.levelEmpty - (FUNNEL.levelEmpty - FUNNEL.levelFull) * fill;
    liquid!.setAttribute("transform", `translate(0 ${level})`);

    // The logo is the funnel's label, turning white as the liquid covers it.
    const covered = clamp(
      (FUNNEL.label.y + labelHeight / 2 - level) / labelHeight,
    );
    logo!.style.fill = `color-mix(in oklab, var(--color-primary-content) ${Math.round(covered * 100)}%, var(--color-primary))`;

    // Stopper pops off for the pour, then back on.
    const off =
      smooth(within(BEATS.stopperOff, p)) - smooth(within(BEATS.stopperOn, p));
    stopper!.setAttribute(
      "transform",
      `translate(${18 * off} ${-34 * off}) rotate(${30 * off} ${FUNNEL.stopperPivot.x} ${FUNNEL.stopperPivot.y})`,
    );

    // Icons → mouth, staggered across the pour window.
    const [pourFrom, pourTo] = BEATS.pour;
    const step =
      (pourTo - pourFrom - POUR_EACH) / Math.max(1, icons.length - 1);
    icons.forEach(({ el, cx, cy, sx, ctrl }, i) => {
      const t = clamp((p - (pourFrom + i * step)) / POUR_EACH);
      if (t <= 0) {
        el.style.translate = "";
        el.style.scale = "";
        el.style.opacity = "";
        return;
      }
      const e = smooth(t);
      // Quadratic Bézier: rest → (wide, above) → mouth.
      const u = 1 - e;
      const x = u * u * sx + 2 * u * e * ctrl.x + e * e * FUNNEL.mouth.x;
      const y = u * u * cy + 2 * u * e * ctrl.y + e * e * FUNNEL.mouth.y;
      el.style.translate = `${x - cx}px ${y - cy}px`;
      el.style.scale = String(1 - 0.85 * e);
      el.style.opacity = String(t > 0.8 ? (1 - t) / 0.2 : 1);
    });

    // Tap opens, a drop swells, then falls along the stream.
    valve!.setAttribute(
      "transform",
      `rotate(${50 * smooth(within(BEATS.valve, p))} ${FUNNEL.valvePivot.x} ${FUNNEL.valvePivot.y})`,
    );
    const fall = within(BEATS.fall, p);
    // The drop hangs from the tip as it swells.
    const swell = fall > 0 ? 0 : 4.5 * smooth(within(BEATS.drip, p));
    drop!.setAttribute("r", String(swell));
    drop!.setAttribute("cy", String(FUNNEL.tip.y + swell * 0.6));
    const travelled = streamLength * fall * fall; // gravity: speeds up
    stream!.style.strokeDashoffset = String(streamLength - travelled);
    if (fall > 0 && fall < 1) {
      const at = stream!.getPointAtLength(travelled);
      streamDrop!.setAttribute("cx", String(at.x));
      streamDrop!.setAttribute("cy", String(at.y));
      streamDrop!.setAttribute("r", String(5 * unit));
    } else {
      // At the bottom the timeline's own drop takes over.
      streamDrop!.setAttribute("r", "0");
    }
  }

  // ── Playback ────────────────────────────────────────────────────────────
  let progress = 0;
  let target = 0;
  let frame = 0;
  let last = 0;

  function tick(now: number) {
    const dt = last ? now - last : 16;
    last = now;
    const forward = target > progress;
    const speed = 1 / (forward ? DURATION.forward : DURATION.reverse);
    progress = forward
      ? Math.min(target, progress + dt * speed)
      : Math.max(target, progress - dt * speed);
    render(progress);
    if (progress !== target) {
      frame = requestAnimationFrame(tick);
    } else {
      frame = 0;
      last = 0;
    }
  }

  function playTo(next: number) {
    target = next;
    if (!frame && progress !== target) {
      last = 0;
      frame = requestAnimationFrame(tick);
    }
  }

  const onScroll = () => {
    if (lab!.classList.contains("is-static")) return;
    // Keep the stream glued to the tip and the track as the page moves.
    measure();
    if (!frame) render(progress);
    // Any scroll down starts the brew; back at the very top it un-brews.
    playTo(window.scrollY > 4 ? 1 : 0);
  };

  function applyMotionPreference() {
    const isStatic = reduceMotion.matches;
    lab!.classList.toggle("is-static", isStatic);
    cancelAnimationFrame(frame);
    frame = 0;
    measure();
    // Landing mid-page (reload, back button) shows the finished state.
    progress = target = !isStatic && window.scrollY > 4 ? 1 : 0;
    render(progress);
  }

  const onResize = () => {
    measure();
    render(progress);
  };

  applyMotionPreference();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  reduceMotion.addEventListener("change", applyMotionPreference);

  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
    reduceMotion.removeEventListener("change", applyMotionPreference);
  };
}
