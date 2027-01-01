export function downloadBlob(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // El revoke va diferido a propósito: `click()` solo agenda la descarga, así
  // que revocar en el mismo tick puede invalidar la URL antes de que el
  // navegador alcance a leerla. Chrome copia el blob y lo tolera; otros
  // motores no, y la descarga falla en silencio.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
