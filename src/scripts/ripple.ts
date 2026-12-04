/**
 * Cursor-tracking ripple for any container with a `.ripple` child span.
 * Pure positioning — the expand-on-hover motion is CSS (`:hover .ripple`
 * in app.css). Mirrors GSContainer's bento-stats ripple for reuse on
 * `.card` components.
 */
export function initRipple(containerSelector: string): () => void {
  const cleanups: (() => void)[] = [];

  document
    .querySelectorAll<HTMLElement>(containerSelector)
    .forEach((container) => {
      const ripple = container.querySelector<HTMLElement>(".ripple");
      if (!ripple) return;

      const setPosition = (e: MouseEvent) => {
        const rect = container.getBoundingClientRect();
        ripple.style.left = e.clientX - rect.left + "px";
        ripple.style.top = e.clientY - rect.top + "px";
      };

      container.addEventListener("mouseover", setPosition);
      container.addEventListener("mouseout", setPosition);

      cleanups.push(() => {
        container.removeEventListener("mouseover", setPosition);
        container.removeEventListener("mouseout", setPosition);
      });
    });

  return () => cleanups.forEach((fn) => fn());
}
