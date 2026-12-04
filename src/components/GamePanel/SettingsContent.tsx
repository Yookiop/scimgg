import type React from 'react';
import type { SettingsSubTab } from '../../types/gamePanelViews';
import { type KeybindingCategory, KeybindingsContent } from './KeybindingsContent';
import './SettingsContent.css';

interface SettingsContentProps {
  /** Replay owns this selection. */
  subTab: SettingsSubTab;
  onSubTabChange: (subTab: SettingsSubTab) => void;
  /** The Keybindings category, owned by the game panel so a reveal can set it. */
  keybindCategory?: KeybindingCategory;
  onKeybindCategoryChange?: (category: KeybindingCategory) => void;
  readOnly?: boolean;
}

const SETTINGS_PAGES = [{ id: 'keybinds', label: 'Keybindings' }] as const;

export const SettingsContent: React.FC<SettingsContentProps> = ({
  subTab,
  onSubTabChange,
  keybindCategory,
  onKeybindCategoryChange,
  readOnly,
}) => (
  // Opts back into page translation inside the game panel's translate="no" boundary:
  // settings labels are user-driven, not the live HUD text that translators tear down.
  <div className="settings-content" translate="yes" style={{ width: 204, height: 275, position: 'relative' }}>
    <div className="settings-content-inner">
      <fieldset className="settings-pages" aria-label="Settings pages">
        {/* A text-bearing track fill leaves adjacent tab sprites at a stale raster scale. */}
        <div
          aria-hidden="true"
          data-testid="settings-segment-track-fill"
          className="settings-pages-fill"
          style={{ position: 'absolute', background: 'var(--color-border)' }}
        />
        {SETTINGS_PAGES.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            className="settings-page-button"
            style={{ position: 'relative' }}
            aria-pressed={subTab === id}
            onClick={() => onSubTabChange(id)}
          >
            <span className="settings-page-label">{label}</span>
          </button>
        ))}
      </fieldset>
      {subTab === 'keybinds' && (
        <KeybindingsContent readOnly={readOnly} category={keybindCategory} onCategoryChange={onKeybindCategoryChange} />
      )}
    </div>
  </div>
);
