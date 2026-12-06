import { afterEach, describe, expect, it } from 'vitest';
import { getActionText, setActionText } from '../useActionText';

describe('the action line', () => {
  afterEach(() => {
    setActionText('scene', null);
    setActionText('tooltip', null);
  });

  it('shows the scene action, and a tooltip over it wins while it is up', () => {
    setActionText('scene', 'Walk here');
    expect(getActionText()).toBe('Walk here');

    setActionText('tooltip', 'Drink Prayer potion(3)');
    expect(getActionText()).toBe('Drink Prayer potion(3)');

    // Leaving the panel falls back to the world under the cursor, not to nothing.
    setActionText('tooltip', null);
    expect(getActionText()).toBe('Walk here');

    setActionText('scene', null);
    expect(getActionText()).toBeNull();
  });

  it('ignores blank text and trims what it keeps', () => {
    setActionText('scene', '   ');
    expect(getActionText()).toBeNull();

    setActionText('scene', '  Attack Sol Heredit  ');
    expect(getActionText()).toBe('Attack Sol Heredit');
  });
});
