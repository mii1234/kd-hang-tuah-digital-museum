import { useCallback, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ImageFrame } from './ImageFrame';
import { useLang } from '../i18n/LanguageContext';
import './PhotoSlider.css';

export interface SlidePhoto { src?: string; alt: string; caption?: string }

interface Props {
  photos: SlidePhoto[];
  /** Controlled index (optional). Without it the slider keeps its own position. */
  index?: number;
  onIndexChange?: (index: number) => void;
  /** Show the slider's own previous/next buttons and dots (cards); the lightbox has its own buttons. */
  controls?: boolean;
  onSlideClick?: (index: number) => void;
  ratio?: string;
  tone?: 'paper' | 'dark';
  eager?: boolean;
  className?: string;
}

/**
 * Photographs side by side on a track that slides smoothly between them. Previous/next buttons, dots,
 * the arrow keys (when focused) and a swipe all move it; reduced-motion users get an instant change.
 */
export function PhotoSlider({ photos, index, onIndexChange, controls = true, onSlideClick, ratio = '4 / 3', tone = 'paper', eager, className = '' }: Props) {
  const { t } = useLang();
  const [own, setOwn] = useState(0);
  const count = photos.length;
  const current = Math.min(index ?? own, Math.max(count - 1, 0));
  const setIndex = useCallback((i: number) => {
    const next = ((i % count) + count) % count;
    if (index === undefined) setOwn(next);
    onIndexChange?.(next);
  }, [count, index, onIndexChange]);

  // swipe: follow the finger, then settle on the nearest photograph
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
  const moved = useRef(false);
  const [drag, setDrag] = useState(0);
  const viewport = useRef<HTMLDivElement>(null);
  const onDown = (e: React.PointerEvent) => {
    if (count < 2 || (e.pointerType === 'mouse' && e.button !== 0)) return;
    start.current = { x: e.clientX, y: e.clientY, id: e.pointerId }; moved.current = false;
  };
  const onMove = (e: React.PointerEvent) => {
    const s = start.current; if (!s || s.id !== e.pointerId) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (!moved.current && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { moved.current = true; viewport.current?.setPointerCapture(e.pointerId); }
    if (moved.current) setDrag(dx);
  };
  const onUp = (e: React.PointerEvent) => {
    const s = start.current; start.current = null; if (!s) return;
    const dx = e.clientX - s.x, w = viewport.current?.clientWidth ?? 1;
    setDrag(0);
    if (moved.current && Math.abs(dx) > Math.min(60, w * 0.15)) setIndex(current + (dx < 0 ? 1 : -1));
  };

  const pct = count ? -current * 100 : 0;
  return (
    <div className={`pslider ${className}`} aria-roledescription="carousel">
      <div
        className={`pslider__viewport${drag ? ' is-dragging' : ''}`}
        ref={viewport}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        onKeyDown={(e) => { if (count < 2) return; if (e.key === 'ArrowRight') { e.preventDefault(); setIndex(current + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); setIndex(current - 1); } }}
      >
        <div className="pslider__track" style={{ transform: `translateX(calc(${pct}% + ${drag}px))` }}>
          {photos.map((p, i) => (
            <div className="pslider__slide" key={i} aria-hidden={i !== current} aria-label={t('image_of', { a: i + 1, b: count })} role="group">
              {onSlideClick ? (
                <button type="button" className="pslider__open" tabIndex={i === current ? 0 : -1}
                  onClick={(e) => { if (moved.current) { e.preventDefault(); return; } onSlideClick(i); }} aria-label={p.alt} aria-haspopup="dialog">
                  <ImageFrame src={p.src} alt={p.alt} caption={p.caption} ratio={ratio} tone={tone} eager={eager || Math.abs(i - current) <= 1} />
                </button>
              ) : (
                <ImageFrame src={p.src} alt={p.alt} caption={p.caption} ratio={ratio} tone={tone} eager={eager || Math.abs(i - current) <= 1} />
              )}
            </div>
          ))}
        </div>
        {controls && count > 1 && (
          <>
            <button type="button" className="pslider__nav pslider__nav--prev" onClick={() => setIndex(current - 1)} aria-label={t('previous_image')}><ChevronLeft size={20} aria-hidden="true" /></button>
            <button type="button" className="pslider__nav pslider__nav--next" onClick={() => setIndex(current + 1)} aria-label={t('next_image')}><ChevronRight size={20} aria-hidden="true" /></button>
          </>
        )}
      </div>
      {controls && count > 1 && (
        <div className="pslider__dots" role="group" aria-label={t('image_of', { a: current + 1, b: count })}>
          {photos.map((_, i) => (
            <button key={i} type="button" className="pslider__dot" aria-current={i === current} aria-label={t('image_of', { a: i + 1, b: count })} onClick={() => setIndex(i)} />
          ))}
        </div>
      )}
    </div>
  );
}
