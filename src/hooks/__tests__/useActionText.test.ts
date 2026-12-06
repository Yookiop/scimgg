import { afterEach, describe, expect, it } from 'vitest';
import { getActionText, setActionText } from '../useActionText';

describe('the action line', () => {
  afterEach(() => {
    setActionText('scene', null);
    setActionText('tooltip', null);
  });

  it('shows the scene action, and a tooltip over it wins while it is up', () => {
    setActionText('scene', 'Walk here');
    expect(getActionText()).toEqual([{ text: 'Walk here' }]);

    setActionText('tooltip', 'Drink Prayer potion(3)');
    expect(getActionText()).toEqual([{ text: 'Drink Prayer potion(3)' }]);

    // Leaving the panel falls back to the world under the cursor, not to nothing.
    setActionText('tooltip', null);
    expect(getActionText()).toEqual([{ text: 'Walk here' }]);

    setActionText('scene', null);
    expect(getActionText()).toBeNull();
  });

  it('keeps the spans a hover gives it, colours included', () => {
    setActionText('tooltip', [
      { text: 'Attack ', color: '#ffffff' },
      { text: 'TzKal-Zuk', color: '#ffff00' },
      { text: '  (level-1400)', color: '#ff0000' },
    ]);

    expect(getActionText()).toEqual([
      { text: 'Attack ', color: '#ffffff' },
      { text: 'TzKal-Zuk', color: '#ffff00' },
      { text: '  (level-1400)', color: '#ff0000' },
    ]);
  });

  it('ignores blank text and trims what it keeps', () => {
    setActionText('scene', '   ');
    expect(getActionText()).toBeNull();

    setActionText('scene', '  Attack Sol Heredit  ');
    expect(getActionText()).toEqual([{ text: 'Attack Sol Heredit' }]);
  });
});
