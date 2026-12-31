import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { RegistroScreen } from '../RegistroScreen';

// Como en el navegador: sin el puente de Android (que además necesita `window`, y aquí no hay).
vi.mock('../../lib/androidBridge', () => ({ isAndroidBridgeAvailable: () => false }));

describe('RegistroScreen', () => {
  it.each(['LPM reposo', 'LPM mín.', 'LPM máx.'])('el campo «%s» lleva la explicación de LPM', (label) => {
    const html = renderToStaticMarkup(<RegistroScreen />);
    const field = html.split('<label').find((part) => part.includes(label));
    const hintId = field?.match(/<input[^>]*aria-describedby="([^"]+)"/)?.[1];
    expect(hintId).toBeDefined();
    const hint = html.match(new RegExp(`id="${hintId}"[^>]*>([^<]+)`))?.[1];
    expect(hint).toContain('latidos por minuto');
  });
});
