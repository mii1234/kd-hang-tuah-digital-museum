import { Images } from 'lucide-react';
import type { ShipComponent } from '../../data/types';
import { useLang } from '../../i18n/LanguageContext';
import { ImageFrame } from '../../components/ImageFrame';
import { VerificationBadge } from '../../components/VerificationBadge';
import { PhotoSlider } from '../../components/PhotoSlider';

export function ComponentCard({ component, onOpen }: { component: ShipComponent; onOpen: (index?: number) => void }) {
  const { t, cat, componentName } = useLang();
  const n = component.Image_URLs.length;
  const body = (
    <span className="comp-card__body">
      <span className="comp-card__cat">{cat(component.Category)}</span>
      <span className="comp-card__name">{componentName(component)}</span>
      {component.Ship_Section && <span className="comp-card__section">{t('component_section')}: {component.Ship_Section}</span>}
      <span className="comp-card__foot">
        <span className="comp-card__count"><Images size={14} aria-hidden="true" /> {n === 1 ? t('photo_count_one') : t('photos_count', { n })}</span>
        <VerificationBadge status={component.Verification} demo={component.Is_Demo_Data} />
      </span>
    </span>
  );
  if (n > 1) {
    // several photographs: slide between them on the card; tap a photograph or the text to open it full size
    const name = componentName(component);
    return (
      <div className="comp-card comp-card--multi">
        <PhotoSlider photos={component.Image_URLs.map((src, i) => ({ src, alt: `${name} — ${i + 1}`, caption: name }))} onSlideClick={(i) => onOpen(i)} />
        <button type="button" className="comp-card__open" onClick={() => onOpen(0)} aria-haspopup="dialog">{body}</button>
      </div>
    );
  }
  return (
    <button type="button" className="comp-card" onClick={() => onOpen(0)} aria-haspopup="dialog">
      <ImageFrame src={component.Image_URLs[0]} alt={componentName(component)} caption={componentName(component)} ratio="4 / 3" />
      <span className="comp-card__body">
        <span className="comp-card__cat">{cat(component.Category)}</span>
        <span className="comp-card__name">{componentName(component)}</span>
        {component.Ship_Section && <span className="comp-card__section">{t('component_section')}: {component.Ship_Section}</span>}
        <span className="comp-card__foot">
          <span className="comp-card__count"><Images size={14} aria-hidden="true" /> {n === 1 ? t('photo_count_one') : t('photos_count', { n })}</span>
          <VerificationBadge status={component.Verification} demo={component.Is_Demo_Data} />
        </span>
      </span>
    </button>
  );
}
