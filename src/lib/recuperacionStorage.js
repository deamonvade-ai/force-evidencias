/**
 * Limpieza compensatoria de miniaturas recién subidas cuando falla el guardado.
 * Solo solicita borrar una ruta de foto generada por la aplicación.
 * La autorización final para DELETE corresponde a Storage RLS, que protege
 * fotografías ya registradas y referencias históricas.
 */
const RUTA_MINIATURA = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[0-9]+\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.jpg$/i;

export async function limpiarCargaFallida(storage, ruta) {
  if (typeof ruta !== "string" || !RUTA_MINIATURA.test(ruta)) return false;
  const { data, error } = await storage.remove([ruta]);
  // Una respuesta sin error pero sin archivos retirados no acredita borrado.
  return !error && Array.isArray(data) && data.length > 0;
}
