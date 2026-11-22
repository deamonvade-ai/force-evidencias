-- Force Evidencias · fase 1 · 2026-11-22
-- Ejecutar como una única transacción. No elimina fotos ni trabajos.
-- 1. El cierre formal también debe actualizar el trabajo principal.
-- 2. La política de inserción debe validar la versión real del checklist.
-- 3. Técnicos activos pueden leer SOLO referencias vinculadas a sus trabajos.

BEGIN;

CREATE FUNCTION public.ft_sincronizar_cierre_trabajo()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path TO ''
AS $$
BEGIN
  UPDATE public.trabajos AS t
  SET estado = 'finalizado',
      fecha_finalizacion = COALESCE(t.fecha_finalizacion, NEW.cerrado_en)
  WHERE t.id = NEW.trabajo_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'No se pudo reflejar el cierre en el trabajo %', NEW.trabajo_id;
  END IF;

  RETURN NEW;
END;
$$;

-- No es una RPC expuesta a los clientes.
REVOKE ALL ON FUNCTION public.ft_sincronizar_cierre_trabajo()
FROM PUBLIC, anon, authenticated;

CREATE TRIGGER ft_cierre_sincronizar_trabajo
AFTER INSERT ON public.ft_cierres_trabajo
FOR EACH ROW
EXECUTE FUNCTION public.ft_sincronizar_cierre_trabajo();

-- Reparación controlada de registros YA cerrados: utiliza la fecha real del cierre.
UPDATE public.trabajos AS t
SET estado = 'finalizado',
    fecha_finalizacion = COALESCE(t.fecha_finalizacion, c.cerrado_en)
FROM public.ft_cierres_trabajo AS c
WHERE c.trabajo_id = t.id
  AND (t.estado IS DISTINCT FROM 'finalizado' OR t.fecha_finalizacion IS NULL);

-- RLS: se corrige la condición tautológica t.checklist_version_id=t.checklist_version_id.
ALTER POLICY ft_fotos_insertar ON public.ft_evidencias_fotos
WITH CHECK (
  creado_por = (SELECT auth.uid())
  AND EXISTS (
    SELECT 1
    FROM public.trabajos AS t
    JOIN public.tecnicos AS te ON te.id = t.tecnico_id
    JOIN public.perfiles AS p ON p.id = te.usuario_id
    JOIN public.ft_checklist_versiones AS v ON v.id = t.checklist_version_id
    WHERE t.id = ft_evidencias_fotos.trabajo_id
      AND te.usuario_id = (SELECT auth.uid())
      AND p.rol = 'tecnico'
      AND p.activo IS TRUE
      AND t.checklist_version_id = ft_evidencias_fotos.checklist_version_id
      AND v.tipo_proyecto_id = t.tipo_proyecto_id
      AND EXISTS (
        SELECT 1
        FROM jsonb_array_elements(COALESCE(v.contenido->'etapas', '[]'::jsonb)) AS etapa(value)
        CROSS JOIN LATERAL jsonb_array_elements(COALESCE(etapa.value->'requisitos', '[]'::jsonb)) AS requisito(value)
        WHERE (requisito.value->>'id') = ft_evidencias_fotos.requisito_id::text
          AND ft_evidencias_fotos.numero_foto BETWEEN 1 AND (requisito.value->>'max_fotos')::integer
      )
  )
);

-- Política adicional: el técnico puede ver referencias solamente de las
-- versiones publicadas asignadas a sus propios trabajos.
CREATE POLICY ft24_referencias_tecnico_select
ON storage.objects
FOR SELECT TO authenticated
USING (
  bucket_id = 'referencias-evidencias'
  AND EXISTS (
    SELECT 1
    FROM public.trabajos AS t
    JOIN public.tecnicos AS te ON te.id = t.tecnico_id
    JOIN public.perfiles AS p ON p.id = te.usuario_id
    JOIN public.ft_checklist_versiones AS v
      ON v.id = t.checklist_version_id
     AND v.tipo_proyecto_id = t.tipo_proyecto_id
    CROSS JOIN LATERAL jsonb_array_elements(COALESCE(v.contenido->'etapas', '[]'::jsonb)) AS etapa(value)
    CROSS JOIN LATERAL jsonb_array_elements(COALESCE(etapa.value->'requisitos', '[]'::jsonb)) AS requisito(value)
    WHERE te.usuario_id = (SELECT auth.uid())
      AND te.activo IS TRUE
      AND p.rol = 'tecnico'
      AND p.activo IS TRUE
      AND (requisito.value->>'referencia_imagen') = storage.objects.name
  )
);

COMMIT;
