-- Fase GPS visitas: check-in/check-out asociado a trabajos, sin modificar fotos.
-- El navegador aporta coordenadas al registrar la entrada/salida.
-- La hora la genera PostgreSQL. No hay geocerca porque ft_sitios no contiene coordenadas.

BEGIN;

CREATE TABLE public.ft_visitas_trabajo (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  trabajo_id bigint NOT NULL REFERENCES public.trabajos(id),
  tecnico_usuario_id uuid NOT NULL REFERENCES auth.users(id),
  checkin_en timestamptz NOT NULL DEFAULT now(),
  checkin_latitud double precision NOT NULL CHECK (checkin_latitud BETWEEN -90 AND 90),
  checkin_longitud double precision NOT NULL CHECK (checkin_longitud BETWEEN -180 AND 180),
  checkin_precision_m double precision NOT NULL CHECK (checkin_precision_m > 0 AND checkin_precision_m <= 2000),
  checkout_en timestamptz,
  checkout_latitud double precision CHECK (checkout_latitud BETWEEN -90 AND 90),
  checkout_longitud double precision CHECK (checkout_longitud BETWEEN -180 AND 180),
  checkout_precision_m double precision CHECK (checkout_precision_m > 0 AND checkout_precision_m <= 2000),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ft_visitas_checkout_completo CHECK (
    (checkout_en IS NULL AND checkout_latitud IS NULL AND checkout_longitud IS NULL AND checkout_precision_m IS NULL)
    OR
    (checkout_en IS NOT NULL AND checkout_en >= checkin_en AND checkout_latitud IS NOT NULL AND checkout_longitud IS NOT NULL AND checkout_precision_m IS NOT NULL)
  )
);

CREATE UNIQUE INDEX ft_visitas_trabajo_una_abierta
  ON public.ft_visitas_trabajo(trabajo_id) WHERE checkout_en IS NULL;
CREATE INDEX ft_visitas_trabajo_historial
  ON public.ft_visitas_trabajo(trabajo_id,checkin_en DESC);

ALTER TABLE public.ft_visitas_trabajo ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.ft_visitas_trabajo FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.ft_visitas_trabajo TO authenticated;

CREATE POLICY ft_visitas_select_por_rol
ON public.ft_visitas_trabajo FOR SELECT TO authenticated
USING (
  tecnico_usuario_id = (SELECT auth.uid())
  OR (SELECT public.es_supervisor_activo())
);

-- No hay políticas INSERT ni UPDATE ni privilegios directos para clientes.
-- Los únicos cambios se hacen con RPC con autorización explícita.

CREATE FUNCTION public.ft_registrar_checkin(
  p_trabajo_id bigint,
  p_latitud double precision,
  p_longitud double precision,
  p_precision_m double precision
) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_id uuid;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Debes iniciar sesión';
  END IF;
  IF p_latitud IS NULL OR p_latitud NOT BETWEEN -90 AND 90
     OR p_longitud IS NULL OR p_longitud NOT BETWEEN -180 AND 180
     OR p_precision_m IS NULL OR p_precision_m <= 0 OR p_precision_m > 2000 THEN
    RAISE EXCEPTION 'Coordenadas GPS o precisión no válidas';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.perfiles p
    WHERE p.id = v_uid AND p.rol = 'tecnico' AND p.activo IS TRUE
  ) THEN
    RAISE EXCEPTION 'Solo un técnico activo puede registrar la visita';
  END IF;

  -- Bloqueo del trabajo para evitar carreras entre inicio y cierre.
  PERFORM 1
  FROM public.trabajos t
  JOIN public.tecnicos te ON te.id = t.tecnico_id
  WHERE t.id = p_trabajo_id AND t.estado = 'en_proceso'
    AND t.sitio_id IS NOT NULL
    AND te.usuario_id = v_uid AND te.activo IS TRUE
  FOR UPDATE OF t;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'El trabajo debe estar activo, tener sitio y estar asignado al técnico';
  END IF;

  INSERT INTO public.ft_visitas_trabajo
    (trabajo_id,tecnico_usuario_id,checkin_latitud,checkin_longitud,checkin_precision_m)
  VALUES (p_trabajo_id,v_uid,p_latitud,p_longitud,p_precision_m)
  RETURNING id INTO v_id;
  RETURN v_id;
EXCEPTION WHEN unique_violation THEN
  RAISE EXCEPTION 'Ya existe una entrada sin salida registrada para este trabajo';
END;
$$;

CREATE FUNCTION public.ft_registrar_checkout(
  p_trabajo_id bigint,
  p_latitud double precision,
  p_longitud double precision,
  p_precision_m double precision
) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_id uuid;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Debes iniciar sesión';
  END IF;
  IF p_latitud IS NULL OR p_latitud NOT BETWEEN -90 AND 90
     OR p_longitud IS NULL OR p_longitud NOT BETWEEN -180 AND 180
     OR p_precision_m IS NULL OR p_precision_m <= 0 OR p_precision_m > 2000 THEN
    RAISE EXCEPTION 'Coordenadas GPS o precisión no válidas';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.perfiles p
    WHERE p.id=v_uid AND p.rol='tecnico' AND p.activo IS TRUE
  ) THEN
    RAISE EXCEPTION 'Solo un técnico activo puede registrar la salida';
  END IF;

  SELECT v.id INTO v_id
  FROM public.ft_visitas_trabajo v
  JOIN public.trabajos t ON t.id=v.trabajo_id
  JOIN public.tecnicos te ON te.id=t.tecnico_id
  WHERE v.trabajo_id=p_trabajo_id AND v.tecnico_usuario_id=v_uid
    AND te.usuario_id=v_uid AND te.activo IS TRUE
    AND v.checkout_en IS NULL
  ORDER BY v.checkin_en DESC
  LIMIT 1
  FOR UPDATE OF v;

  IF v_id IS NULL THEN
    RAISE EXCEPTION 'No existe una visita abierta del técnico para este trabajo';
  END IF;

  UPDATE public.ft_visitas_trabajo
  SET checkout_en=now(), checkout_latitud=p_latitud,
      checkout_longitud=p_longitud, checkout_precision_m=p_precision_m
  WHERE id=v_id;
  RETURN v_id;
END;
$$;

REVOKE ALL ON FUNCTION public.ft_registrar_checkin(bigint,double precision,double precision,double precision)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.ft_registrar_checkout(bigint,double precision,double precision,double precision)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ft_registrar_checkin(bigint,double precision,double precision,double precision) TO authenticated;
GRANT EXECUTE ON FUNCTION public.ft_registrar_checkout(bigint,double precision,double precision,double precision) TO authenticated;

COMMIT;
