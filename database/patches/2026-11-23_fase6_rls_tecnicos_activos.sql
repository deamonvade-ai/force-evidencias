-- Refuerzo de RLS: una sesión con token vigente no basta si se desactiva
-- el perfil o el vínculo de técnico. Todas las reglas son ADICIONALES y restrictivas.
-- Supervisores activos conservan sus accesos según políticas permisivas existentes.
BEGIN;

CREATE POLICY ft_seg_tech_activo_trabajos
ON public.trabajos AS RESTRICTIVE FOR SELECT TO authenticated
USING (
  (SELECT public.es_supervisor_activo())
  OR EXISTS (
    SELECT 1 FROM public.tecnicos te
    JOIN public.perfiles p ON p.id=te.usuario_id
    WHERE te.id=trabajos.tecnico_id
      AND te.usuario_id=(SELECT auth.uid())
      AND te.activo IS TRUE AND p.activo IS TRUE AND p.rol='tecnico'
  )
);

CREATE POLICY ft_seg_tech_activo_tecnicos
ON public.tecnicos AS RESTRICTIVE FOR SELECT TO authenticated
USING (
  (SELECT public.es_supervisor_activo())
  OR (
    usuario_id=(SELECT auth.uid()) AND activo IS TRUE
    AND EXISTS (SELECT 1 FROM public.perfiles p
      WHERE p.id=usuario_id AND p.activo IS TRUE AND p.rol='tecnico')
  )
);

CREATE POLICY ft_seg_tech_activo_visitas
ON public.ft_visitas_trabajo AS RESTRICTIVE FOR SELECT TO authenticated
USING (
  (SELECT public.es_supervisor_activo())
  OR EXISTS (
    SELECT 1 FROM public.trabajos t
    JOIN public.tecnicos te ON te.id=t.tecnico_id
    JOIN public.perfiles p ON p.id=te.usuario_id
    WHERE t.id=ft_visitas_trabajo.trabajo_id
      AND te.usuario_id=(SELECT auth.uid())
      AND te.activo IS TRUE AND p.activo IS TRUE AND p.rol='tecnico'
  )
);

CREATE POLICY ft_seg_tech_activo_fotos_select
ON public.ft_evidencias_fotos AS RESTRICTIVE FOR SELECT TO authenticated
USING (
  (SELECT public.es_supervisor_activo())
  OR EXISTS (
    SELECT 1 FROM public.trabajos t
    JOIN public.tecnicos te ON te.id=t.tecnico_id
    JOIN public.perfiles p ON p.id=te.usuario_id
    WHERE t.id=ft_evidencias_fotos.trabajo_id
      AND te.usuario_id=(SELECT auth.uid())
      AND te.activo IS TRUE AND p.activo IS TRUE AND p.rol='tecnico'
  )
);

CREATE POLICY ft_seg_tech_activo_fotos_insert
ON public.ft_evidencias_fotos AS RESTRICTIVE FOR INSERT TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.trabajos t
    JOIN public.tecnicos te ON te.id=t.tecnico_id
    JOIN public.perfiles p ON p.id=te.usuario_id
    WHERE t.id=ft_evidencias_fotos.trabajo_id
      AND te.usuario_id=(SELECT auth.uid())
      AND te.activo IS TRUE AND p.activo IS TRUE AND p.rol='tecnico'
  )
);

CREATE POLICY ft_seg_tech_activo_envios
ON public.ft_envios_revision AS RESTRICTIVE FOR SELECT TO authenticated
USING (
  (SELECT public.es_supervisor_activo())
  OR EXISTS (
    SELECT 1 FROM public.trabajos t
    JOIN public.tecnicos te ON te.id=t.tecnico_id
    JOIN public.perfiles p ON p.id=te.usuario_id
    WHERE t.id=ft_envios_revision.trabajo_id
      AND te.usuario_id=(SELECT auth.uid())
      AND te.activo IS TRUE AND p.activo IS TRUE AND p.rol='tecnico'
  )
);

CREATE POLICY ft_seg_tech_activo_cierres
ON public.ft_cierres_trabajo AS RESTRICTIVE FOR SELECT TO authenticated
USING (
  (SELECT public.es_supervisor_activo())
  OR EXISTS (
    SELECT 1 FROM public.trabajos t
    JOIN public.tecnicos te ON te.id=t.tecnico_id
    JOIN public.perfiles p ON p.id=te.usuario_id
    WHERE t.id=ft_cierres_trabajo.trabajo_id
      AND te.usuario_id=(SELECT auth.uid())
      AND te.activo IS TRUE AND p.activo IS TRUE AND p.rol='tecnico'
  )
);

CREATE POLICY ft_seg_tech_activo_historial
ON public.ft_fotos_historial AS RESTRICTIVE FOR SELECT TO authenticated
USING (
  (SELECT public.es_supervisor_activo())
  OR EXISTS (
    SELECT 1 FROM public.trabajos t
    JOIN public.tecnicos te ON te.id=t.tecnico_id
    JOIN public.perfiles p ON p.id=te.usuario_id
    WHERE t.id=ft_fotos_historial.trabajo_id
      AND te.usuario_id=(SELECT auth.uid())
      AND te.activo IS TRUE AND p.activo IS TRUE AND p.rol='tecnico'
  )
);

-- El módulo clásico POWER ON tiene permisos de escritura directa;
-- restringirlos también a técnicos que mantengan el vínculo activo.
CREATE POLICY ft_seg_tech_activo_evidencias
ON public.evidencias AS RESTRICTIVE FOR ALL TO authenticated
USING (
  (SELECT public.es_supervisor_activo())
  OR EXISTS (
    SELECT 1 FROM public.trabajos t
    JOIN public.tecnicos te ON te.id=t.tecnico_id
    JOIN public.perfiles p ON p.id=te.usuario_id
    WHERE t.id=evidencias.trabajo_id
      AND te.usuario_id=(SELECT auth.uid())
      AND te.activo IS TRUE AND p.activo IS TRUE AND p.rol='tecnico'
  )
)
WITH CHECK (
  (SELECT public.es_supervisor_activo())
  OR EXISTS (
    SELECT 1 FROM public.trabajos t
    JOIN public.tecnicos te ON te.id=t.tecnico_id
    JOIN public.perfiles p ON p.id=te.usuario_id
    WHERE t.id=evidencias.trabajo_id
      AND te.usuario_id=(SELECT auth.uid())
      AND te.activo IS TRUE AND p.activo IS TRUE AND p.rol='tecnico'
  )
);

COMMIT;
