"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { Locale } from "./translations";
import styles from "./cinematic-opening.module.css";

const firstPour = {
  en: ["The first pour.", "Rich aroma. A smooth finish. A moment to slow down."],
  zh: ["第一杯咖啡。", "浓郁香气，柔顺回味。享受片刻悠闲。"],
  ko: ["첫 잔의 여유.", "풍부한 향과 부드러운 여운. 잠시 쉬어 가세요."],
  ja: ["最初の一杯。", "豊かな香りと、なめらかな余韻。ゆっくり楽しむひととき。"],
} satisfies Record<Locale, [string, string]>;

const beans = [
  { x: "87%", mobileX: "79%", size: "95px", start: 0.24, angle: -32, turn: 68, drift: -0.10 },
  { x: "56%", mobileX: "8%", size: "60px", start: 0.68, angle: 25, turn: -53, drift: 0.18 },
  { x: "91%", mobileX: "91%", size: "43px", start: 0.69, angle: 94, turn: 35, drift: -0.06 },
];

export default function CinematicOpening({
  children,
  locale,
}: {
  children: ReactNode;
  locale: Locale;
}) {
  const opening = useRef<HTMLDivElement>(null);
  const pour = useRef<HTMLElement>(null);
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sequence = opening.current;
    const pourScene = pour.current;
    const layerElement = layer.current;
    if (!sequence || !pourScene || !layerElement) return;

    const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
    const layers = Array.from(layerElement.children) as HTMLElement[];
    let frame = 0;

    function draw() {
      frame = 0;
      if (motionPreference.matches || !sequence || !pourScene) return;

      const bounds = sequence.getBoundingClientRect();
      if (bounds.bottom < 0 || bounds.top > window.innerHeight) return;

      const heroHeight = pourScene.offsetTop;
      const scroll = Math.max(0, -bounds.top);
      const progress = Math.min(1, scroll / Math.max(1, heroHeight + pourScene.offsetHeight * 0.24));
      const mobile = window.innerWidth <= 760;
      const width = sequence.clientWidth;

      layers.forEach((element, index) => {
        const bean = beans[index];
        const vertical = heroHeight * bean.start + scroll * (0.89 + index * 0.055);
        const drift = mobile ? bean.drift * 0.32 : bean.drift;
        element.style.transform = `translate3d(${width * drift * progress}px, ${vertical}px, 0) rotate(${bean.angle + progress * bean.turn}deg)`;
        element.style.opacity = String(Math.max(0, Math.min(1, (0.95 - progress) * 5)));
      });

      pourScene.style.setProperty("--pour-scale", String(1.035 - progress * 0.035));
    }

    function scheduleDraw() {
      if (!frame && !motionPreference.matches) frame = requestAnimationFrame(draw);
    }

    draw();
    window.addEventListener("scroll", scheduleDraw, { passive: true });
    window.addEventListener("resize", scheduleDraw);
    motionPreference.addEventListener("change", scheduleDraw);
    const resizeObserver = new ResizeObserver(scheduleDraw);
    resizeObserver.observe(sequence);
    return () => {
      window.removeEventListener("scroll", scheduleDraw);
      window.removeEventListener("resize", scheduleDraw);
      motionPreference.removeEventListener("change", scheduleDraw);
      resizeObserver.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className={styles.sequence} ref={opening}>
      {children}
      <section className={styles.pour} ref={pour} aria-labelledby="first-pour">
        <Image className={styles.pourPhoto} src="/images/cinematic/first-pour.webp" alt="" fill sizes="100vw" />
        <div className={styles.pourCopy}>
          <h2 id="first-pour">{firstPour[locale][0]}</h2>
          <p>{firstPour[locale][1]}</p>
        </div>
      </section>
      <div className={styles.beanLayer} ref={layer} aria-hidden="true">
        {beans.map((bean) => (
          <span
            key={bean.x}
            className={styles.bean}
            style={{ "--bean-x": bean.x, "--bean-mobile-x": bean.mobileX, "--bean-size": bean.size } as CSSProperties}
          >
            <Image src="/images/cinematic/roasted-bean.webp" alt="" width={300} height={220} />
          </span>
        ))}
      </div>
    </div>
  );
}
