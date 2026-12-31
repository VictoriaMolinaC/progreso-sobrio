import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ScaleSelector } from '../ScaleSelector';

describe('ScaleSelector', () => {
  it('asocia la explicación de los extremos con el grupo de botones', () => {
    const hint = '1 = muy baja · 5 = muy alta';
    const html = renderToStaticMarkup(
      <ScaleSelector label="Energía" value={3} onChange={() => {}} hint={hint} />,
    );
    const hintId = html.match(/role="group"[^>]*aria-describedby="([^"]+)"/)?.[1];
    expect(hintId).toBeDefined();
    expect(html).toContain(`id="${hintId}"`);
    expect(html).toContain(hint);
    expect(html).toContain('aria-pressed="true"');
  });

  it('no referencia una explicación que no existe', () => {
    const html = renderToStaticMarkup(
      <ScaleSelector label="Ánimo" value={undefined} onChange={() => {}} />,
    );
    expect(html).not.toContain('aria-describedby');
  });
});
