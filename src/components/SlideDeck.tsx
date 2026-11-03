import {
  FocusEvent,
  KeyboardEvent,
  PointerEvent,
  ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

type SlideDeckProps = {
  /** One node per slide. Track height follows the tallest slide. */
  slides: ReactNode[];
  /** Short labels for the indicator row. Falls back to plain bars. */
  labels?: string[];
  /** Milliseconds each slide holds before advancing. */
  interval?: number;
  /** Accessible name for the whole deck. */
  label: string;
  className?: string;
};

const SWIPE_THRESHOLD = 48;

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(query.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

const SlideDeck = ({ slides, labels, interval = 5500, label, className = '' }: SlideDeckProps) => {
  const count = slides.length;
  const [index, setIndex] = useState(0);
  const [drag, setDrag] = useState(0);
  const [visible, setVisible] = useState(false);
  const [held, setHeld] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const pointerStart = useRef<number | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  const go = useCallback(
    (next: number) => setIndex(((next % count) + count) % count),
    [count],
  );

  // Only run the timer while the deck is on screen and nobody is interacting.
  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.4 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const playing = visible && !held && !reducedMotion && count > 1;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => go(index + 1), interval);
    return () => window.clearTimeout(timer);
  }, [playing, index, interval, go]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      go(index + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      go(index - 1);
    }
  };

  // Pause for keyboard users, but let a tap on an indicator resume the timer.
  const onFocus = (event: FocusEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    try {
      if (target.matches(':focus-visible')) setHeld(true);
    } catch {
      setHeld(true);
    }
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse') return;
    pointerStart.current = event.clientX;
    setHeld(true);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (pointerStart.current === null) return;
    setDrag(event.clientX - pointerStart.current);
  };

  const onPointerUp = () => {
    if (pointerStart.current === null) return;
    if (drag <= -SWIPE_THRESHOLD) go(index + 1);
    else if (drag >= SWIPE_THRESHOLD) go(index - 1);
    pointerStart.current = null;
    setDrag(0);
    setHeld(false);
  };

  return (
    <div
      ref={rootRef}
      className={className}
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={onFocus}
      onBlur={() => setHeld(false)}
    >
      <div
        className="overflow-hidden"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div
          className="flex touch-pan-y items-stretch"
          style={{
            transform: `translate3d(calc(${-index * 100}% + ${drag}px), 0, 0)`,
            transition: pointerStart.current !== null ? 'none' : 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {slides.map((slide, i) => (
            <div
              key={i}
              className="w-full shrink-0"
              aria-hidden={i !== index}
              style={{
                opacity: reducedMotion || i === index ? 1 : 0.25,
                transition: 'opacity 500ms ease-out',
              }}
            >
              {/* Re-keying the active slide restarts its entrance animation */}
              <div
                key={i === index ? 'active' : 'idle'}
                className={i === index && !reducedMotion ? 'deck-rise' : undefined}
              >
                {slide}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Indicators double as the timer readout */}
      <div className="mt-10 flex gap-2 sm:gap-3">
        {slides.map((_, i) => {
          const active = i === index;
          return (
            <button
              key={i}
              type="button"
              onClick={() => go(i)}
              aria-label={labels?.[i] ?? `Slide ${i + 1}`}
              aria-current={active}
              className="group flex-1 pt-3 text-left"
            >
              <span className="block h-[2px] w-full overflow-hidden bg-black/[0.09]">
                <span
                  key={`${i}-${active ? index : 'idle'}-${playing}`}
                  className="block h-full origin-left bg-neutral-900"
                  style={
                    active
                      ? playing
                        ? {
                            animation: `deck-progress ${interval}ms linear forwards`,
                          }
                        : { transform: 'scaleX(1)' }
                      : { transform: 'scaleX(0)' }
                  }
                />
              </span>
              {labels?.[i] && (
                <span
                  className={`mt-3 hidden text-[12px] font-medium transition-colors sm:block ${
                    active ? 'text-neutral-900' : 'text-neutral-400 group-hover:text-neutral-600'
                  }`}
                >
                  {labels[i]}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default SlideDeck;
