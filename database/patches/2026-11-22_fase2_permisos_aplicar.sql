-- Force Evidencias · Fase 2 · Reducir exposición RPC anónima
-- El frontend usa sesiones autenticadas y las políticas RLS deben continuar
-- pudiendo llamar las funciones de supervisión.
BEGIN;

REVOKE EXECUTE ON FUNCTION public.es_supervisor() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.es_supervisor_activo() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.es_supervisor_activo() TO authenticated;

-- Esta función devuelve event_trigger, no es una RPC para usuarios finales.
-- El disparador de DDL se ejecuta mediante el mecanismo de PostgreSQL.
REVOKE EXECUTE ON FUNCTION public.rls_auto_enable() FROM PUBLIC, anon, authenticated;

COMMIT;
