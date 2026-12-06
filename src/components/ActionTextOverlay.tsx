import type React from 'react';
import { useActionText } from '../hooks/useActionText';
import './ActionTextOverlay.css';

/**
 * The line RuneScape paints in the viewport's top-left corner: what a click on the thing under the
 * cursor would do. Fed by the scene hover and by the game's own hover tooltips; always plain white,
 * never the tooltip card's per-kind colors.
 */
export const ActionTextOverlay: React.FC = () => {
  const text = useActionText();
  if (!text) return null;
  return (
    <div className="action-text" aria-live="off">
      {text}
    </div>
  );
};
