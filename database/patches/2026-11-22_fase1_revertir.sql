-- Force Evidencias · reversión de la fase 1
-- Restablece las políticas anteriores y elimina el disparador de sincronización.
-- Nota: NO vuelve a marcar trabajos cerrados como "en_proceso".
-- Los datos normalizados permanecen correctos; para una reversión de datos
-- se requiere un respaldo puntual del registro anterior a la migración.
BEGIN;

DROP POLICY IF EXISTS ft24_referencias_tecnico_select ON storage.objects;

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
      AND t.checklist_version_id = t.checklist_version_id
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

DROP TRIGGER IF EXISTS ft_cierre_sincronizar_trabajo ON public.ft_cierres_trabajo;
DROP FUNCTION IF EXISTS public.ft_sincronizar_cierre_trabajo();

COMMIT;
