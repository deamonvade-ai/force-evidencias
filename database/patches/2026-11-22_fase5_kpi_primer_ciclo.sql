-- Fase KPI: registro del primer envío y primera revisión para medición prospectiva.
-- No se reconstruyen ni modifican trabajos históricos; no inventar la línea base.
BEGIN;

CREATE TABLE public.ft_kpi_primer_ciclo (
  trabajo_id bigint PRIMARY KEY REFERENCES public.trabajos(id),
  checklist_version_id uuid NOT NULL REFERENCES public.ft_checklist_versiones(id),
  primer_envio_en timestamptz NOT NULL,
  requisitos_obligatorios integer NOT NULL CHECK (requisitos_obligatorios >= 0),
  requisitos_cubiertos integer NOT NULL CHECK (requisitos_cubiertos >= 0 AND requisitos_cubiertos <= requisitos_obligatorios),
  primera_revision_en timestamptz,
  fotos_revisadas_primera_revision integer CHECK (fotos_revisadas_primera_revision >= 0),
  fotos_aprobadas_primera_revision integer CHECK (fotos_aprobadas_primera_revision >= 0),
  fotos_observadas_primera_revision integer CHECK (fotos_observadas_primera_revision >= 0),
  registrado_en timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ft_kpi_revision_consistente CHECK (
    (primera_revision_en IS NULL AND fotos_revisadas_primera_revision IS NULL
      AND fotos_aprobadas_primera_revision IS NULL AND fotos_observadas_primera_revision IS NULL)
    OR
    (primera_revision_en IS NOT NULL
      AND primera_revision_en >= primer_envio_en
      AND fotos_revisadas_primera_revision IS NOT NULL
      AND fotos_aprobadas_primera_revision IS NOT NULL
      AND fotos_observadas_primera_revision IS NOT NULL
      AND fotos_revisadas_primera_revision = fotos_aprobadas_primera_revision + fotos_observadas_primera_revision)
  )
);

ALTER TABLE public.ft_kpi_primer_ciclo ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.ft_kpi_primer_ciclo FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.ft_kpi_primer_ciclo TO authenticated;
CREATE POLICY ft_kpi_lectura_supervisor ON public.ft_kpi_primer_ciclo
  FOR SELECT TO authenticated USING ((SELECT public.es_supervisor_activo()));

-- Solo se ejecuta como disparador de la inserción realizada por la RPC validada.
CREATE FUNCTION public.ft_kpi_capturar_primer_envio()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $$
DECLARE
  v_contenido jsonb;
  v_etapa jsonb;
  v_req jsonb;
  v_min integer;
  v_cuenta integer;
  v_obligatorios integer := 0;
  v_cubiertos integer := 0;
BEGIN
  SELECT v.contenido INTO v_contenido
  FROM public.ft_checklist_versiones v WHERE v.id=NEW.checklist_version_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'No se encontró la versión publicada para KPI'; END IF;

  FOR v_etapa IN
    SELECT value FROM jsonb_array_elements(coalesce(v_contenido->'etapas','[]'::jsonb))
  LOOP
    FOR v_req IN
      SELECT value FROM jsonb_array_elements(coalesce(v_etapa->'requisitos','[]'::jsonb))
    LOOP
      IF coalesce((v_req->>'obligatorio')::boolean,true) THEN
        v_obligatorios := v_obligatorios + 1;
        v_min := greatest(1,coalesce((v_req->>'min_fotos')::integer,1));
        SELECT count(*) INTO v_cuenta
        FROM public.ft_evidencias_fotos f
        WHERE f.trabajo_id=NEW.trabajo_id
          AND f.checklist_version_id=NEW.checklist_version_id
          AND f.requisito_id=(v_req->>'id')::uuid;
        IF v_cuenta >= v_min THEN
          v_cubiertos := v_cubiertos + 1;
        END IF;
      END IF;
    END LOOP;
  END LOOP;

  INSERT INTO public.ft_kpi_primer_ciclo
    (trabajo_id,checklist_version_id,primer_envio_en,requisitos_obligatorios,requisitos_cubiertos)
  VALUES (NEW.trabajo_id,NEW.checklist_version_id,NEW.enviado_en,v_obligatorios,v_cubiertos)
  ON CONFLICT (trabajo_id) DO NOTHING;
  RETURN NEW;
END;
$$;

-- Primera revisión completada: antes de que un reenvío reemplace las marcas.
CREATE FUNCTION public.ft_kpi_capturar_primera_revision()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $$
DECLARE
  v_aprobadas integer;
  v_observadas integer;
BEGIN
  SELECT
    count(*) FILTER (WHERE estado='aprobada'),
    count(*) FILTER (WHERE estado='observada')
  INTO v_aprobadas,v_observadas
  FROM public.ft_evidencias_fotos
  WHERE trabajo_id=NEW.trabajo_id AND checklist_version_id=NEW.checklist_version_id;

  UPDATE public.ft_kpi_primer_ciclo
  SET primera_revision_en=coalesce(NEW.revisado_en, now()),
      fotos_revisadas_primera_revision=v_aprobadas+v_observadas,
      fotos_aprobadas_primera_revision=v_aprobadas,
      fotos_observadas_primera_revision=v_observadas
  WHERE trabajo_id=NEW.trabajo_id AND primera_revision_en IS NULL;

  RETURN NEW;
END;
$$;

CREATE TRIGGER ft_kpi_log_primer_envio
AFTER INSERT ON public.ft_envios_revision
FOR EACH ROW EXECUTE FUNCTION public.ft_kpi_capturar_primer_envio();

CREATE TRIGGER ft_kpi_log_primera_revision
AFTER UPDATE OF estado ON public.ft_envios_revision
FOR EACH ROW WHEN (NEW.estado='revisado' AND OLD.estado IS DISTINCT FROM NEW.estado)
EXECUTE FUNCTION public.ft_kpi_capturar_primera_revision();

REVOKE ALL ON FUNCTION public.ft_kpi_capturar_primer_envio()
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.ft_kpi_capturar_primera_revision()
  FROM PUBLIC, anon, authenticated;
COMMIT;
