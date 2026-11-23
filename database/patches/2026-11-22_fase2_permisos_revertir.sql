-- Reversión de los permisos históricos de funciones (Fase 2)
-- Solo ejecutar para restaurar la exposición previa a la fase 2.
BEGIN;
GRANT EXECUTE ON FUNCTION public.es_supervisor() TO PUBLIC;
GRANT EXECUTE ON FUNCTION public.es_supervisor_activo() TO PUBLIC;
GRANT EXECUTE ON FUNCTION public.rls_auto_enable() TO PUBLIC;
COMMIT;
