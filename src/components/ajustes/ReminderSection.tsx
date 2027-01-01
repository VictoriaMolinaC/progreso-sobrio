import { type FormEvent, useState } from 'react';
import { isAndroidBridgeAvailable } from '../../lib/androidBridge';
import { downloadReminder } from '../../lib/reminder';

const PRIVACY_WARNING =
  'El archivo se genera en este dispositivo, con la fecha, la hora y una etiqueta discreta (PS), sin tus registros. Si lo importas a un calendario con cuenta (Google, iCloud, etc.), el recordatorio podría verse en otros dispositivos conectados a esa cuenta. Para importar en Google Calendar necesitas un computador. ¿Descargar?';

export function ReminderSection() {
  const [time, setTime] = useState('20:00');
  const [message, setMessage] = useState<string | null>(null);
  const android = isAndroidBridgeAvailable();

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!window.confirm(PRIVACY_WARNING)) {
      setMessage('No se descargó ningún archivo.');
      return;
    }
    try {
      const filename = downloadReminder(time);
      setMessage(`Archivo generado: ${filename}. Impórtalo en tu calendario (Google Calendar requiere un computador). Revisa que la repetición diaria y la alarma hayan quedado activas.`);
    } catch {
      setMessage('No se pudo generar el recordatorio. Inténtalo de nuevo.');
    }
  };

  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold text-ink dark:text-ink-dark">Recordatorio diario</h2>
      <p className="mb-3 text-sm text-ink-soft dark:text-ink-soft-dark">
        Puedes generar un archivo de calendario para acordarte de hacer tu registro. No incluye rachas, sustancias ni tus registros.
      </p>
      {android ? (
        <p className="text-sm text-ink-soft dark:text-ink-soft-dark">
          Por ahora, el archivo se puede descargar desde la versión web de la app. La app Android aún no permite guardar archivos de calendario.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
          <label htmlFor="reminder-time" className="text-sm font-medium text-ink dark:text-ink-dark">Hora del recordatorio</label>
          <div className="flex flex-wrap gap-2">
            <input
              id="reminder-time"
              type="time"
              value={time}
              required
              onChange={(event) => {
                setTime(event.target.value);
                setMessage(null);
              }}
              className="min-h-11 rounded-xl border border-ink/20 bg-base px-3 py-2 text-ink scheme-light dark:border-ink-dark/15 dark:bg-base-dark dark:text-ink-dark dark:scheme-dark"
            />
            <button
              type="submit"
              disabled={!time}
              className="min-h-11 rounded-xl bg-primary-button px-4 py-2 text-sm font-semibold text-white hover:bg-primary-text disabled:opacity-50"
            >
              Descargar recordatorio (.ics)
            </button>
          </div>
          <p className="text-sm text-ink-soft dark:text-ink-soft-dark">
            Se usa la hora local de tu calendario. Si sincronizas el calendario con una cuenta, el evento puede aparecer en otros equipos.
            Para cambiar o quitar el recordatorio, edítalo en tu calendario.
          </p>
          {message && <p role="status" className="text-sm text-ink-soft dark:text-ink-soft-dark">{message}</p>}
        </form>
      )}
    </section>
  );
}
