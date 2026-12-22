import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";

export type ThemeMode = "apple" | "cartoon";

interface RippleItem {
  id: number;
  x: number;
  y: number;
  size: number;
}

/**
 * Animate UI / Motion Primitives inspired button with tactile click water-ripple.
 * Renders plain button semantics in cartoon mode to preserve original styling verbatim.
 */
export function RippleButton({
  apple,
  className = "",
  onClick,
  children,
  ...rest
}: {
  apple: boolean;
  className?: string;
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void;
  children: ReactNode;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick">) {
  const [ripples, setRipples] = useState<RippleItem[]>([]);
  const reduced = useReducedMotion();
  const nextId = useRef(0);

  function handleClick(e: MouseEvent<HTMLButtonElement>) {
    if (apple && !reduced && !rest.disabled) {
      const rect = e.currentTarget.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 1.45;
      const x = e.clientX ? e.clientX - rect.left : rect.width / 2;
      const y = e.clientY ? e.clientY - rect.top : rect.height / 2;
      const id = ++nextId.current;
      setRipples((prev) => [...prev.slice(-3), { id, x, y, size }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 580);
    }
    onClick?.(e);
  }

  return (
    <button {...rest} className={apple ? `${className} ys-ripple-host`.trim() : className} onClick={handleClick}>
      {children}
      {apple && (
        <span className="ys-ripple-layer" aria-hidden="true">
          <AnimatePresence>
            {ripples.map((r) => (
              <motion.span
                key={r.id}
                className="ys-ripple-wave"
                style={{ left: r.x - r.size / 2, top: r.y - r.size / 2, width: r.size, height: r.size }}
                initial={{ scale: 0, opacity: 0.42 }}
                animate={{ scale: 1.5, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.54, ease: [0.22, 1, 0.36, 1] }}
              />
            ))}
          </AnimatePresence>
        </span>
      )}
    </button>
  );
}

/**
 * Motion Primitives inspired rolling counter for Apple telemetry numbers.
 */
export function AnimatedNumber({
  value,
  padDigits = 0,
  active,
}: {
  value: number;
  padDigits?: number;
  active: boolean;
}) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    if (!active || reduced) {
      prevRef.current = value;
      setShown(value);
      return;
    }
    const from = prevRef.current;
    prevRef.current = value;
    const controls = animate(from, value, {
      duration: 0.55,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setShown(Math.round(latest)),
    });
    return () => controls.stop();
  }, [value, active, reduced]);

  const text = padDigits > 0 ? String(shown).padStart(padDigits, "0") : String(shown);
  return <>{text}</>;
}

/**
 * Aceternity UI / React Bits inspired pointer-tracking glass spotlight card.
 */
export function SpotlightCard({
  as = "article",
  apple,
  className = "",
  children,
  spotlightColor = "rgba(0, 113, 227, 0.09)",
  ...rest
}: {
  as?: "article" | "button" | "div";
  apple: boolean;
  className?: string;
  spotlightColor?: string;
  children: ReactNode;
} & Record<string, unknown>) {
  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);
  const reduced = useReducedMotion();

  const background = useMotionTemplate`radial-gradient(300px circle at ${mouseX}px ${mouseY}px, rgba(255, 255, 255, 0.78), ${spotlightColor} 42%, transparent 72%)`;

  function handleMouseMove(e: MouseEvent<HTMLElement>) {
    if (!apple || reduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  }

  function handleMouseLeave() {
    if (!apple) return;
    mouseX.set(-300);
    mouseY.set(-300);
  }

  const Tag = as as "article";
  return (
    <Tag
      {...(rest as Record<string, unknown>)}
      className={className}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {children}
      {apple && !reduced && <motion.span className="ys-spotlight" style={{ background }} aria-hidden="true" />}
    </Tag>
  );
}

export interface HeroFeatureItem {
  id: number;
  name: string;
  location: string;
  quote: string;
  score: number;
}

/**
 * Aceternity 3D Tilt + Liquid Glass Keynote Hero Showcase for Apple mode.
 */
export function AppleHeroStage({
  total,
  redCount,
  fiveStarItems,
  onSelectDish,
}: {
  total: number;
  redCount: number;
  fiveStarItems: readonly HeroFeatureItem[];
  onSelectDish: (id: number) => void;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const reduced = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);

  const smoothX = useSpring(px, { stiffness: 180, damping: 24 });
  const smoothY = useSpring(py, { stiffness: 180, damping: 24 });

  const rotateX = useTransform(smoothY, [0, 1], [6.5, -6.5]);
  const rotateY = useTransform(smoothX, [0, 1], [-7.5, 7.5]);
  const glareX = useTransform(smoothX, [0, 1], ["12%", "88%"]);
  const glareY = useTransform(smoothY, [0, 1], ["12%", "88%"]);
  const glareBg = useMotionTemplate`radial-gradient(360px circle at ${glareX} ${glareY}, rgba(255, 255, 255, 0.72), transparent 68%)`;

  useEffect(() => {
    if (reduced || fiveStarItems.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((i) => (i + 1) % fiveStarItems.length);
    }, 4600);
    return () => window.clearInterval(timer);
  }, [reduced, fiveStarItems.length]);

  const current = fiveStarItems[activeIndex % fiveStarItems.length] || fiveStarItems[0];
  const redRate = total > 0 ? Math.round((redCount / total) * 100) : 0;

  function onPointerMove(e: MouseEvent<HTMLDivElement>) {
    if (reduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - rect.left) / rect.width);
    py.set((e.clientY - rect.top) / rect.height);
  }

  function onPointerLeave() {
    px.set(0.5);
    py.set(0.5);
  }

  return (
    <div className="ys-apple-stage" onMouseMove={onPointerMove} onMouseLeave={onPointerLeave}>
      <div className="ys-apple-aurora" aria-hidden="true">
        <span className="ys-orb ys-orb-1" />
        <span className="ys-orb ys-orb-2" />
        <span className="ys-orb ys-orb-3" />
      </div>

      <motion.div
        className="ys-apple-card3d"
        style={reduced ? undefined : { rotateX, rotateY, transformPerspective: 1100 }}
      >
        {!reduced && <motion.div className="ys-apple-glare" style={{ background: glareBg }} aria-hidden="true" />}
        <div className="ys-apple-beam" aria-hidden="true" />

        <div className="ys-apple-cardhead">
          <span className="ys-apple-chip">
            <span className="ys-live-dot" aria-hidden="true" />
            燕园食鉴 · Pro
          </span>
          <span className="ys-apple-edition">5.0 ★ 精选展台</span>
        </div>

        <div className="ys-apple-showcase" aria-live="polite">
          <AnimatePresence mode="wait">
            {current && (
              <motion.div
                key={current.id}
                className="ys-apple-slide"
                initial={reduced ? false : { opacity: 0, y: 12, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={reduced ? undefined : { opacity: 0, y: -10, filter: "blur(6px)" }}
                transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="ys-apple-loc">{current.location}</span>
                <strong className="ys-apple-dish">{current.name}</strong>
                <p className="ys-apple-quote">{current.quote}</p>
                <div className="ys-apple-slide-foot ys-hero-controls" data-live="">
                  <button
                    type="button"
                    className="ys-apple-inspect"
                    onClick={() => onSelectDish(current.id)}
                  >
                    直达这道五星菜
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M5 12h14m-5-5 5 5-5 5" />
                    </svg>
                  </button>
                  <div className="ys-apple-dots" role="tablist" aria-label="切换精选菜品">
                    {fiveStarItems.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={idx === activeIndex}
                        aria-label={`查看 ${item.name}`}
                        className={idx === activeIndex ? "is-active" : undefined}
                        onClick={() => setActiveIndex(idx)}
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="ys-apple-metrics">
          <div className="ys-apple-metric">
            <b>{total}</b>
            <span>累计实测</span>
          </div>
          <div className="ys-apple-metric">
            <b>{redRate}%</b>
            <span>红榜推荐率</span>
          </div>
          <div className="ys-apple-metric">
            <b>{fiveStarItems.length}</b>
            <span>五星封神</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/**
 * Floating bottom-right Liquid Glass / Kawaii theme switcher dock.
 */
export function CornerThemeDock({
  themeMode,
  onChange,
}: {
  themeMode: ThemeMode;
  onChange: (next: ThemeMode) => void;
}) {
  const reduced = useReducedMotion();
  const options: readonly { id: ThemeMode; label: string }[] = [
    { id: "cartoon", label: "卡通风" },
    { id: "apple", label: "苹果风" },
  ];

  return (
    <aside className="ys-theme-dock" data-live="" aria-label="切换页面视觉风格">
      <div className="ys-theme-pill" role="group" aria-label="视觉风格切换">
        {options.map((opt) => {
          const active = themeMode === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              className={`ys-theme-btn ${active ? "is-active" : ""}`}
              aria-pressed={active}
              onClick={() => onChange(opt.id)}
            >
              {active && (
                <motion.span
                  layoutId="ys-theme-thumb"
                  className="ys-theme-thumb"
                  transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 390, damping: 27, mass: 0.9 }}
                  aria-hidden="true"
                />
              )}
              <span className="ys-theme-btn-inner">
                {opt.id === "cartoon" ? (
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 3l2.2 4.9L19.5 9l-3.9 3.6.9 5.3L12 15.3 7.5 17.9l.9-5.3L4.5 9l5.3-1.1L12 3z" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3.5" y="4.5" width="17" height="12" rx="3" />
                    <path d="M8.5 20h7M12 16.5V20" />
                  </svg>
                )}
                <span>{opt.label}</span>
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
