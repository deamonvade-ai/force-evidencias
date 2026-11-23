-- Fase 9: protección del bucket de fotografías dinámicas y limpieza limitada.
-- Restringe cargas cuando un trabajo ya se envió (excepto correcciones autorizadas).
-- Nunca permite borrar rutas presentes en fotos actuales o historial.
BEGIN;

CREATE POLICY ft9_dinamicas_select_activos
ON storage.objects AS RESTRICTIVE FOR SELECT TO authenticated
USING (
  bucket_id <> 'evidencias-dinamicas'
  OR (SELECT public.es_supervisor_activo())
  OR EXISTS (
    SELECT 1 FROM public.trabajos t
    JOIN public.tecnicos te ON te.id = t.tecnico_id
    JOIN public.perfiles p ON p.id = te.usuario_id
    WHERE t.id::text = (storage.foldername(name))[2]
      AND te.usuario_id = (SELECT auth.uid())
      AND te.activo IS TRUE AND p.rol = 'tecnico' AND p.activo IS TRUE
  )
);

CREATE POLICY ft9_dinamicas_insert_activos
ON storage.objects AS RESTRICTIVE FOR INSERT TO authenticated
WITH CHECK (
  bucket_id <> 'evidencias-dinamicas'
  OR EXISTS (
    SELECT 1 FROM public.trabajos t
    JOIN public.tecnicos te ON te.id = t.tecnico_id
    JOIN public.perfiles p ON p.id = te.usuario_id
    WHERE t.id::text = (storage.foldername(name))[2]
      AND te.usuario_id = (SELECT auth.uid())
      AND te.activo IS TRUE AND p.rol = 'tecnico' AND p.activo IS TRUE
      AND t.estado = 'en_proceso'
      AND (
        NOT EXISTS (SELECT 1 FROM public.ft_envios_revision e WHERE e.trabajo_id = t.id)
        OR EXISTS (
          SELECT 1 FROM public.ft_envios_revision e
          JOIN public.ft_evidencias_fotos f
            ON f.trabajo_id=e.trabajo_id
          WHERE e.trabajo_id=t.id AND e.estado='correccion'
            AND f.estado='observada'
            AND f.requisito_id::text = (storage.foldername(name))[3]
        )
      )
  )
);

-- Eliminación ÚNICAMENTE por el técnico asignado, durante los primeros
-- 15 minutos y cuando la imagen no forma parte de un registro ni del historial.
-- No se otorga DELETE sobre evidencias antiguas ni fotos aprobadas.
CREATE POLICY ft9_dinamicas_eliminar_huerfanas_recientes
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id='evidencias-dinamicas'
  AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  AND array_length(storage.foldername(name),1)=3
  AND name ~ '\.jpg$'
  AND created_at >= now() - interval '15 minutes'
  AND EXISTS (
    SELECT 1 FROM public.trabajos t
    JOIN public.tecnicos te ON te.id=t.tecnico_id
    JOIN public.perfiles p ON p.id=te.usuario_id
    WHERE t.id::text=(storage.foldername(name))[2]
      AND te.usuario_id=(SELECT auth.uid())
      AND te.activo IS TRUE AND p.rol='tecnico' AND p.activo IS TRUE
      AND t.estado='en_proceso'
  )
  AND NOT EXISTS (
    SELECT 1 FROM public.ft_evidencias_fotos f
    WHERE f.miniatura_url=storage.objects.name
  )
  AND NOT EXISTS (
    SELECT 1 FROM public.ft_fotos_historial h
    WHERE h.registro_anterior->>'miniatura_url'=storage.objects.name
  )
);

COMMIT;
