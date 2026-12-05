import type React from 'react';
import { useRef } from 'react';
import { EXPERIMENTAL_COMBINATIONS } from '../data/experimentalCombinations';
import { ESC_PRIORITY, useEscapeLayer } from '../hooks/useEscapeLayer';
import { useBackdropDismiss } from './ui/backdropDismiss';
import { CloseButton } from './ui/CloseButton';
import { sheet } from './ui/mobileSheet';
import { OsrsButton } from './ui/OsrsButton';
import { useCenteredModalSnap } from './ui/useCenteredModalSnap';
import './ExperimentalCombinationsModal.css';

interface ExperimentalCombinationsModalProps {
  readonly onClose: () => void;
}

/**
 * The encounter picker's "?" entry: a shell for fights that pair bosses the game never pairs.
 * `EXPERIMENTAL_COMBINATIONS` is empty until the first one is built, so there is nothing to select
 * yet; the list is rendered the moment it stops being empty.
 */
export const ExperimentalCombinationsModal: React.FC<ExperimentalCombinationsModalProps> = ({ onClose }) => {
  const cardRef = useRef<HTMLElement>(null);
  useCenteredModalSnap(cardRef);
  const backdropDismiss = useBackdropDismiss(cardRef, onClose);
  useEscapeLayer(ESC_PRIORITY.EXPERIMENTAL_COMBINATIONS, true, onClose);

  return (
    <div
      className="experimental-modal-overlay"
      {...sheet.overlay}
      {...backdropDismiss}
      role="dialog"
      aria-modal="true"
      aria-labelledby="experimental-modal-title"
      onMouseDown={(event) => {
        if (event.target instanceof Element && event.target.closest('button')) event.preventDefault();
      }}
    >
      <div className="experimental-modal-backdrop" />
      <section ref={cardRef} className="experimental-modal-card centered-modal-snap" {...sheet.card}>
        <header className="experimental-modal-header" {...sheet.head}>
          <div className="experimental-modal-heading">
            <h2 id="experimental-modal-title">Experimental combinations</h2>
            <p>Fights that pair bosses the game never pairs.</p>
          </div>
          <CloseButton className="experimental-modal-close" {...sheet.close} onClick={onClose} aria-label="Close" />
        </header>

        <div className="experimental-modal-body" {...sheet.body}>
          {EXPERIMENTAL_COMBINATIONS.length > 0 ? (
            <ul className="experimental-modal-list">
              {EXPERIMENTAL_COMBINATIONS.map((combination) => (
                <li key={combination.id} className="experimental-modal-row">
                  <span className="experimental-modal-name">{combination.name}</span>
                  <span className="experimental-modal-description">{combination.description}</span>
                  <span className="experimental-modal-badge">Soon</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="experimental-modal-note">
              Nothing is set up here yet. Two TzKal-Zuks at once, a triple Vardorvis, an Inferno run shared with Yama —
              combinations like these will be configured from this panel once they exist.
            </p>
          )}
        </div>

        <footer className="experimental-modal-footer" {...sheet.foot}>
          <OsrsButton onClick={onClose}>Close</OsrsButton>
        </footer>
      </section>
    </div>
  );
};
