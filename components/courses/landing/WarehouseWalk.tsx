"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { trackEvent } from "@/lib/analytics";
import styles from "./WarehouseWalk.module.css";

/**
 * Scroll-driven film hero: a short intro plays once, then scrolling moves the
 * camera through seven clips. Each clip's last frame is the next clip's first
 * frame, so the joins are invisible. Film source: tools/ewm-warehouse-walk.
 *
 * Copy is server-rendered children: `hero`, then one `beats` entry per clip from
 * the second clip on. Reduced motion and data saver get a still and plain copy.
 */
const LEGS = 7;
const SETTLE = 0.45; // 0 = linear; higher lets the camera slow down mid-clip, where copy peaks

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};

function setPanel(el: HTMLElement | null, opacity: number) {
  if (!el) return;
  el.style.opacity = opacity.toFixed(3);
  el.style.transform = `translateY(${((1 - opacity) * 14).toFixed(1)}px)`;
  el.inert = opacity < 0.4;
}

export function WarehouseWalk({
  base,
  hero,
  beats,
}: {
  /** Folder with intro/leg1…7 clips and start/built stills. */
  base: string;
  hero: ReactNode;
  beats: ReactNode[];
}) {
  const rootRef = useRef<HTMLElement>(null);
  const filmRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const beatRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const root = rootRef.current;
    const film = filmRef.current;
    if (!root || !film) return;

    const still = film.querySelector("img");
    const portrait = window.matchMedia("(max-aspect-ratio: 1/1)");
    const saveData = (navigator as { connection?: { saveData?: boolean } })
      .connection?.saveData;
    const showBuilt = () => {
      film.querySelectorAll("source").forEach((s) => s.remove());
      if (still) still.src = `${base}/built-${portrait.matches ? "m" : "d"}.webp`;
    };
    if (
      saveData ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      root.dataset.static = "";
      showBuilt();
      return;
    }

    let stop = () => {};

    // Everything tied to one film format; restarted when the screen rotates.
    const start = (playIntro: boolean) => {
      const suffix = portrait.matches ? "-m" : "";
      const abort = new AbortController();
      const urls: string[] = [];
      const clips: (HTMLVideoElement | undefined)[] = [];
      const requested = new Set<number>();
      let shown: HTMLVideoElement | undefined;
      let intro: HTMLVideoElement | undefined;
      let cur = -1;
      let frame = 0;
      let visible = true;
      let finished = false;
      let touched = false;
      const primeClip = (v: HTMLVideoElement) =>
        v.play().then(() => v.pause()).catch(() => {});

      const makeVideo = () => {
        const v = document.createElement("video");
        v.muted = true;
        v.playsInline = true;
        v.preload = "auto";
        v.setAttribute("aria-hidden", "true");
        v.tabIndex = -1;
        film.appendChild(v);
        return v;
      };
      const show = (v: HTMLVideoElement) => {
        if (shown === v) return;
        v.dataset.on = "";
        if (shown) delete shown.dataset.on;
        shown = v;
      };

      // Clips are fetched whole so every frame can be reached instantly.
      const load = (i: number) => {
        if (i < 0 || i >= LEGS || requested.has(i)) return;
        requested.add(i);
        fetch(`${base}/leg${i + 1}${suffix}.mp4`, { signal: abort.signal })
          .then((r) => (r.ok ? r.blob() : Promise.reject(new Error("clip"))))
          .then((blob) => {
            const url = URL.createObjectURL(blob);
            urls.push(url);
            const v = makeVideo();
            // Only show a clip once it has really painted a frame.
            v.addEventListener("seeked", () => {
              v.dataset.ready = "";
              wake();
            }, { once: true });
            v.addEventListener("loadeddata", () => {
              v.currentTime = 0.001;
              if (touched) primeClip(v);
              wake();
            }, { once: true });
            v.src = url;
            clips[i] = v;
          })
          // A failed clip is not retried: the previous frame simply stays up.
          .catch(() => {});
      };

      const tick = () => {
        frame = 0;
        if (!visible) return;
        const rect = root.getBoundingClientRect();
        const span = rect.height - window.innerHeight;
        const p = clamp(-rect.top / span) * LEGS;
        cur = cur < 0 ? p : cur + (p - cur) * 0.18;
        if (Math.abs(p - cur) < 0.0015) cur = p;

        const leg = Math.min(LEGS - 1, Math.floor(cur));
        if (p > 0.01 || !intro || intro.ended) {
          load(leg);
          load(leg + 1);
          if (cur > leg + 0.5) load(leg + 2);
          if (cur < leg + 0.3) load(leg - 1);
        }
        const x = cur - leg;
        const c = x - 0.5;
        const eased = (1 - SETTLE) * x + SETTLE * (4 * c * c * c + 0.5);
        const v = clips[leg];
        let settled = cur === p;
        if (v?.duration && (cur > 0.01 || !intro || intro.ended)) {
          const t = clamp(eased, 0.0005, 0.995) * v.duration;
          if (v.seeking) settled = false;
          else if (Math.abs(v.currentTime - t) > 0.012) {
            v.currentTime = t;
            settled = false;
          }
          if (v.dataset.ready !== undefined) show(v);
        }

        setPanel(heroRef.current, smooth(1 - (cur - 0.12) / 0.45));
        beatRefs.current.forEach((el, i) => {
          const local = cur - (i + 1);
          const last = i === beatRefs.current.length - 1;
          setPanel(
            el,
            last && local > 0.5 ? 1 : smooth((0.5 - Math.abs(local - 0.5)) / 0.26),
          );
        });
        if (barRef.current)
          barRef.current.style.transform = `scaleX(${(cur / LEGS).toFixed(4)})`;
        if (!finished && cur > LEGS - 0.5) {
          finished = true;
          trackEvent("course_walk_complete", { page: window.location.pathname });
        }
        if (!settled) wake();
      };
      const wake = () => {
        if (!frame) frame = requestAnimationFrame(tick);
      };

      if (playIntro && window.scrollY < window.innerHeight * 0.3) {
        const v = makeVideo();
        intro = v;
        const giveUp = () => {
          if (intro !== v) return;
          intro = undefined;
          showBuilt();
          wake();
        };
        v.addEventListener("playing", () => !shown && show(v), { once: true });
        v.addEventListener("ended", wake, { once: true });
        v.addEventListener("error", giveUp, { once: true });
        v.src = `${base}/intro${suffix}.mp4`;
        // Low-power mode can refuse autoplay: fall back to the finished warehouse.
        v.play().catch(giveUp);
      } else showBuilt();

      // iOS paints seeks on a muted video only after it has played once.
      const prime = () => {
        touched = true;
        clips.forEach((v) => v && primeClip(v));
      };

      const seen = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible) wake();
      });
      seen.observe(root);
      window.addEventListener("scroll", wake, { passive: true });
      window.addEventListener("resize", wake);
      window.addEventListener("touchstart", prime, { once: true, passive: true });
      wake();

      stop = () => {
        abort.abort();
        seen.disconnect();
        cancelAnimationFrame(frame);
        window.removeEventListener("scroll", wake);
        window.removeEventListener("resize", wake);
        window.removeEventListener("touchstart", prime);
        film.querySelectorAll("video").forEach((v) => {
          v.pause();
          v.removeAttribute("src");
          v.remove();
        });
        urls.forEach((u) => URL.revokeObjectURL(u));
      };
    };

    const onRotate = () => {
      stop();
      start(false);
    };
    start(true);
    portrait.addEventListener("change", onRotate);
    return () => {
      portrait.removeEventListener("change", onRotate);
      stop();
    };
  }, [base]);

  return (
    <section ref={rootRef} className={styles.walk}>
      <div className={styles.stage}>
        <div ref={filmRef} className={styles.film} aria-hidden="true">
          <picture>
            <source media="(max-aspect-ratio: 1/1)" srcSet={`${base}/start-m.webp`} />
            <img src={`${base}/start-d.webp`} alt="" fetchPriority="high" />
          </picture>
        </div>
        <div className={styles.scrim} aria-hidden="true" />
        <div className={styles.copy}>
          <div ref={heroRef} className={`${styles.panel} ${styles.hero}`}>
            {hero}
          </div>
          {beats.map((beat, i) => (
            <div
              key={i}
              ref={(el) => {
                beatRefs.current[i] = el;
              }}
              className={`${styles.panel} ${styles.beat}`}
            >
              {beat}
            </div>
          ))}
        </div>
        <div className={styles.bar} aria-hidden="true">
          <span ref={barRef} />
        </div>
      </div>
    </section>
  );
}
