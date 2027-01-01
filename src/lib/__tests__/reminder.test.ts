import { describe, expect, it } from 'vitest';
import { buildDailyReminder } from '../reminder';

describe('Recordatorio diario de calendario', () => {
  it('genera un evento discreto a la hora local y una alarma que se repite', () => {
    const now = new Date(2026, 11, 31, 10, 15);
    const content = buildDailyReminder('21:30', now);
    const lines = content.split('\r\n');

    expect(lines).toContain('DTSTART:20261231T213000');
    expect(lines).toContain('PRODID:-//Local//Calendar//ES');
    expect(lines).toContain(`DTSTAMP:${now.toISOString().replace(/[-:]|\.\d{3}/g, '')}`);
    expect(lines).toContain('RRULE:FREQ=DAILY');
    expect(lines).toContain('SUMMARY:PS');
    expect(lines).toContain('BEGIN:VALARM');
    expect(lines).toContain('TRIGGER:PT0M');
    expect(lines).toContain('ACTION:DISPLAY');
    expect(lines).toContain('DESCRIPTION:PS');
    expect(lines).not.toContain('TZID');
    expect(content).toMatch(/^BEGIN:VCALENDAR\r\n/);
    expect(content).toMatch(/END:VCALENDAR\r\n$/);
    expect(content.replaceAll('\r\n', '')).not.toMatch(/[\r\n]/);
    expect(content).not.toMatch(/progreso.?sobrio|abstinencia|sustancia|craving|racha|@ps\.local/i);
  });

  it('queda privado y no marca tiempo ocupado en un calendario compartido', () => {
    const lines = buildDailyReminder('20:00', new Date(2026, 11, 31, 10)).split('\r\n');
    expect(lines).toContain('CLASS:PRIVATE');
    expect(lines).toContain('TRANSP:TRANSPARENT');
  });

  it('empieza el día siguiente si ya pasó la hora, incluyendo cambio de año', () => {
    const now = new Date(2026, 11, 31, 23, 0);
    expect(buildDailyReminder('08:00', now)).toContain('DTSTART:20270101T080000');
    expect(buildDailyReminder('23:00', now)).toContain('DTSTART:20270101T230000');
  });

  it('no fija un offset de verano ni convierte la hora elegida a UTC', () => {
    const now = new Date(2026, 3, 4, 23);
    expect(buildDailyReminder('08:00', now)).toContain('DTSTART:20260405T080000\r\n');
  });

  it('genera identificadores nuevos sin usar un identificador de cuenta o de dispositivo', () => {
    const now = new Date(2026, 11, 31, 10);
    const id = () => buildDailyReminder('20:00', now).match(/^UID:(.+)\r$/m)?.[1];
    const first = id();
    expect(first).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(id()).not.toBe(first);
  });

  it.each(['', '24:00', '12:60', '9:00', '20:00\r\nSUMMARY:extra'])(
    'rechaza una hora inválida: %j',
    (time) => {
      expect(() => buildDailyReminder(time)).toThrow('Elige una hora válida');
    },
  );
});
