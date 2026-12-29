"use client";

import { useEffect, useRef } from "react";

const IDS = ["hero", "profile", "enerminds", "lumarsoft", "epredios", "projects", "stack", "studies", "contact"];

/**
 * Draws the marble run behind the page and ties it to the scroll. Without
 * WebGL, without JavaScript or with reduced motion the page stays as plain
 * coloured sections.
 */
export default function Stage() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (calm.matches) return;

    let stop = () => {};
    let cancelled = false;

    (async () => {
      const { createScene } = await import("@/lib/scene");
      const root = document.documentElement;
      const font = getComputedStyle(document.body).getPropertyValue("--font-display").trim() || "sans-serif";
      await document.fonts.load(`900 40px ${font.split(",")[0]}`).catch(() => {});
      if (cancelled) return;

      const letters = Array.from(document.querySelectorAll<HTMLElement>("[data-letter]"));
      const lines = Array.from(document.querySelectorAll<HTMLElement>(".name-line"));
      /** Each letter's width is linear in the "wdth" axis: width = a + b * wdth. */
      let fit: { a: number; b: number; x: number; el: HTMLElement }[][] = [];
      let lineY: number[] = [];
      let left = 0;
      let full = 0;
      let marks: number[] = [];
      let max = 1;
      let lastBg = "";
      let lastFg = "";

      let scene: ReturnType<typeof createScene>;
      try {
        scene = createScene(canvas, {
          font,
          steps: ["2023", "2025", "2026"],
          onFrame: ({ c, bg, fg, ball }) => {
            if (bg !== lastBg) root.style.setProperty("--bg", (lastBg = bg));
            if (fg !== lastFg) root.style.setProperty("--fg", (lastFg = fg));
            root.style.setProperty("--veil", String(Math.min(1, Math.max(0, (c - 0.8) / 0.3))));
            if (c < 1.3) {
              // Letters widen where the marble rolls over them
              // and squeeze the rest, so the line always fills the page
              fit.forEach((line) => {
                const near = line.map((l) => Math.exp(-(((l.x - ball.x) / (window.innerWidth * 0.11)) ** 2)));
                const sumA = line.reduce((s, l) => s + l.a, 0);
                const sumB = line.reduce((s, l) => s + l.b, 0);
                const extra = line.reduce((s, l, i) => s + l.b * near[i], 0) * 70;
                const base = (full - sumA - extra) / sumB;
                let x = left;
                line.forEach((l, i) => {
                  const wdth = Math.min(150, Math.max(50, base + near[i] * 70));
                  const width = l.a + l.b * wdth;
                  l.x = x + width / 2;
                  x += width;
                  l.el.style.setProperty("--wdth", wdth.toFixed(1));
                });
              });
            }
          },
        });
      } catch {
        return;
      }

      const measure = () => {
        scene.resize();
        const vh = window.innerHeight;
        max = Math.max(1, root.scrollHeight - vh);
        marks = IDS.map((id, i) => {
          const el = document.getElementById(id);
          const top = el ? el.getBoundingClientRect().top + window.scrollY : 0;
          return i === 0 ? 0 : top - vh * 0.55;
        });
        const widths = (v: number) => {
          letters.forEach((el) => el.style.setProperty("--wdth", String(v)));
          return new Map(letters.map((el) => [el, el.getBoundingClientRect().width]));
        };
        const narrow = widths(50);
        const broad = widths(150);
        const name = document.querySelector<HTMLElement>(".name")!;
        const box = name.getBoundingClientRect();
        left = box.left;
        full = box.width;
        fit = lines.map((line) =>
          Array.from(line.querySelectorAll<HTMLElement>("[data-letter]")).map((el) => {
            const b = (broad.get(el)! - narrow.get(el)!) / 100;
            const r = el.getBoundingClientRect();
            return { a: narrow.get(el)! - 50 * b, b, x: r.left + r.width / 2, el };
          }),
        );
        // The rail runs through the gap between the two lines
        const em = parseFloat(getComputedStyle(name).fontSize);
        lineY = lines.map((l) => l.offsetTop);
        const sticky = parseFloat(getComputedStyle(name).top) || 0;
        scene.setGap(sticky + (lineY[0] + em * 0.68 + lineY[1]) / 2);
        // Tall texts scroll first and only then stay in place
        document.querySelectorAll<HTMLElement>("[data-stick]").forEach((el) => {
          el.style.setProperty("--stick", `${Math.min(vh * 0.15, vh - el.offsetHeight - vh * 0.08)}px`);
        });
      };
      const read = () => {
        const y = window.scrollY;
        let i = IDS.length - 1;
        while (i > 0 && y < marks[i]) i--;
        const end = i === IDS.length - 1 ? max : marks[i + 1];
        return i + Math.min(0.999, Math.max(0, (y - marks[i]) / Math.max(1, end - marks[i])));
      };

      root.classList.add("run");
      measure();
      scene.jump(read());

      let raf = 0;
      let prev = performance.now();
      const tick = (now: number) => {
        const dt = Math.min(0.05, (now - prev) / 1000);
        prev = now;
        scene.setTarget(read());
        scene.update(dt);
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);

      const move = (e: PointerEvent) => {
        if (e.pointerType === "mouse")
          scene.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
      };
      const ro = new ResizeObserver(measure);
      ro.observe(document.body);
      window.addEventListener("resize", measure);
      window.addEventListener("pointermove", move, { passive: true });

      stop = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        window.removeEventListener("resize", measure);
        window.removeEventListener("pointermove", move);
        root.classList.remove("run");
        for (const v of ["--bg", "--fg", "--veil"]) root.style.removeProperty(v);
        scene.dispose();
      };
      const onCalm = () => calm.matches && stop();
      calm.addEventListener("change", onCalm);
    })();

    return () => {
      cancelled = true;
      stop();
    };
  }, []);

  return (
    <>
      <canvas ref={ref} className="stage" aria-hidden="true" />
      <div className="veil" aria-hidden="true" />
    </>
  );
}
