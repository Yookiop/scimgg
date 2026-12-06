import type React from 'react';
import { useActionText } from '../hooks/useActionText';
import './ActionTextOverlay.css';

/**
 * The line RuneScape paints in the viewport's top-left corner: what a click on the thing under the
 * cursor would do. Fed by the scene hover and by the game's own hover tooltips; plain white by
 * default, with the per-kind colours a panel hover carries (a monster's combat level is
 * green/yellow/red against the player's own).
 */
export const ActionTextOverlay: React.FC = () => {
  const spans = useActionText();
  if (!spans) return null;
  return (
    <div className="action-text" aria-live="off">
      {spans.map((span, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the line is rebuilt whole from the hover, so a run has no identity of its own.
        <span key={index} style={span.color ? { color: span.color } : undefined}>
          {span.text}
        </span>
      ))}
    </div>
  );
};
