import { toDateKey } from './dates';
import { downloadBlob } from './download';

const TIME = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

/** ICS sin datos de salud. La hora flotante se mantiene local en los cambios de horario. */
export function buildDailyReminder(time: string, now = new Date()): string {
  if (!TIME.test(time)) throw new Error('Elige una hora válida para el recordatorio.');

  const start = new Date(now);
  const [hours, minutes] = time.split(':').map(Number);
  // Si pasó la hora elegida, empezar mañana en vez de crear un evento vencido.
  if (hours * 60 + minutes <= now.getHours() * 60 + now.getMinutes()) {
    start.setDate(start.getDate() + 1);
  }
  const localDate = toDateKey(start).replaceAll('-', '');
  const utcStamp = now.toISOString().replace(/[-:]|\.\d{3}/g, '');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Local//Calendar//ES',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${crypto.randomUUID()}`,
    `DTSTAMP:${utcStamp}`,
    `DTSTART:${localDate}T${time.replace(':', '')}00`,
    'DURATION:PT5M',
    'RRULE:FREQ=DAILY',
    'SUMMARY:PS',
    // En un calendario compartido: privado y sin aparecer como tiempo ocupado.
    'CLASS:PRIVATE',
    'TRANSP:TRANSPARENT',
    'BEGIN:VALARM',
    'TRIGGER:PT0M',
    'ACTION:DISPLAY',
    'DESCRIPTION:PS',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}

export function downloadReminder(time: string, now = new Date()): string {
  const filename = `ps-${toDateKey(now)}.ics`;
  downloadBlob(buildDailyReminder(time, now), filename, 'text/calendar;charset=utf-8');
  return filename;
}
