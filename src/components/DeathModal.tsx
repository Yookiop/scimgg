import type React from 'react';
import { createPortal } from 'react-dom';
import './DeathModal.css';
import './OutcomeCrest.css';
import type { PracticeSessionState } from '../types/practiceSession';
import type { ReplayPracticeControls } from '../types/replayPractice';
import { OutcomePracticeActions } from './ReplayPractice';

export interface DeathModalProps {
  replayPractice?: ReplayPracticeControls;
  /** The encounter's own restart for the stage the run ended on, where it offers one. */
  encounterSession?: PracticeSessionState | null;
  onRestart: () => void;
  visible: boolean;
  onEnterReplay?: () => void;
  /** Whether replay mode is active — hides modal while replaying */
  isReplaying?: boolean;
  onReturnToLobby?: () => void;
}

export const DeathModal: React.FC<DeathModalProps> = ({
  onRestart,
  visible,
  onEnterReplay,
  onReturnToLobby,
  isReplaying = false,
  replayPractice,
  encounterSession,
}) => {
  // Modal reappears automatically when replay exits (isReplaying → false)
  // while the run is still lost.
  if (!visible || isReplaying) return null;

  return createPortal(
    <div className="death-modal-overlay" role="dialog" aria-modal="true" aria-label="Death Screen">
      <div className="death-modal-content-wrapper">
        <div className="death-modal-card">
          {/* h2, not h1: an idle crawler sees the sim run and the player die, so an h1 here would
              be the only <h1> in the rendered DOM for /yama. The page <h1> lives in SeoLandmark. */}
          <h2 className="death-modal-heading">YOU DIED</h2>
          <div className="death-modal-emblem" aria-hidden="true">
            <span className="death-modal-emblem-line death-modal-emblem-line--l" />
            <span className="death-modal-emblem-diamond" />
            <span className="death-modal-emblem-line death-modal-emblem-line--r" />
          </div>
        </div>

        <div className="death-modal-actions">
          <OutcomePracticeActions
            controls={replayPractice}
            encounterSession={encounterSession}
            onRestart={onRestart}
            onReplay={onEnterReplay}
            onReturnToLobby={onReturnToLobby}
          />
        </div>
      </div>
    </div>,
    document.body,
  );
};
