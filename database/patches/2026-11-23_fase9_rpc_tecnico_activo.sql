-- Fase 9: las RPC de flujo técnico deben comprobar la cuenta Y el vínculo de técnico activo.
-- Se conserva el resto del código y firmas SQL originales, sin tocar registros.
BEGIN;
CREATE OR REPLACE FUNCTION public.ft_corregir_foto_observada(p_foto_id uuid, p_ruta text, p_datos jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE v_foto public.ft_evidencias_fotos%ROWTYPE; v_envio text; v_usuario uuid := auth.uid();
DECLARE v_tamano bigint; v_mimetype text;
BEGIN
 IF v_usuario IS NULL THEN RAISE EXCEPTION 'Sesión inválida'; END IF;
 SELECT f.* INTO v_foto FROM public.ft_evidencias_fotos f WHERE f.id=p_foto_id FOR UPDATE;
 IF NOT FOUND OR v_foto.estado <> 'observada' THEN RAISE EXCEPTION 'La foto no está observada'; END IF;
 IF NOT EXISTS (
   SELECT 1 FROM public.trabajos t JOIN public.tecnicos te ON te.id=t.tecnico_id
   JOIN public.perfiles p ON p.id=te.usuario_id
   WHERE t.id=v_foto.trabajo_id AND te.usuario_id=v_usuario AND te.activo IS TRUE AND p.rol='tecnico' AND p.activo
     AND t.checklist_version_id=v_foto.checklist_version_id
 ) THEN RAISE EXCEPTION 'Trabajo no autorizado'; END IF;
 SELECT e.estado INTO v_envio FROM public.ft_envios_revision e WHERE e.trabajo_id=v_foto.trabajo_id FOR UPDATE;
 IF v_envio IS DISTINCT FROM 'correccion' THEN RAISE EXCEPTION 'El supervisor aún no habilitó correcciones'; END IF;
 IF p_ruta IS NULL OR p_ruta !~ ('^'||v_usuario::text||'/'||v_foto.trabajo_id::text||'/'||v_foto.requisito_id::text||'/[0-9a-f-]{36}[.]jpg$') THEN
   RAISE EXCEPTION 'Ruta de foto incorrecta'; END IF;
 IF p_ruta=v_foto.miniatura_url OR EXISTS (SELECT 1 FROM public.ft_evidencias_fotos f WHERE f.miniatura_url=p_ruta) THEN
   RAISE EXCEPTION 'La ruta debe ser nueva'; END IF;
 SELECT (o.metadata->>'size')::bigint, o.metadata->>'mimetype'
   INTO v_tamano,v_mimetype FROM storage.objects o
   WHERE o.bucket_id='evidencias-dinamicas' AND o.name=p_ruta;
 IF NOT FOUND OR v_tamano IS NULL OR v_tamano>1048576 OR v_mimetype<>'image/jpeg' THEN
   RAISE EXCEPTION 'Miniatura no encontrada o formato inválido'; END IF;
 INSERT INTO public.ft_fotos_historial(foto_id,trabajo_id,registro_anterior,corregido_por)
   VALUES(v_foto.id,v_foto.trabajo_id,to_jsonb(v_foto),v_usuario);
 UPDATE public.ft_evidencias_fotos
 SET miniatura_url=p_ruta,
     foto_original_nombre=left(COALESCE(p_datos->>'foto_original_nombre',''),255),
     fecha_captura=COALESCE((p_datos->>'fecha_captura')::timestamptz,now()),
     latitud=(p_datos->>'latitud')::double precision,
     longitud=(p_datos->>'longitud')::double precision,
     precision_gps=(p_datos->>'precision_gps')::double precision,
     altitud_gps=(p_datos->>'altitud_gps')::double precision,
     precision_altitud_gps=(p_datos->>'precision_altitud_gps')::double precision,
     direccion_gps=p_datos->>'direccion_gps',
     distrito_gps=p_datos->>'distrito_gps',
     ancho_imagen=(p_datos->>'ancho_imagen')::integer,
     alto_imagen=(p_datos->>'alto_imagen')::integer,
     brillo=(p_datos->>'brillo')::integer,
     estado='pendiente_revision', observacion=NULL
 WHERE id=v_foto.id;
END; $function$
;

CREATE OR REPLACE FUNCTION public.ft_enviar_trabajo_revision(p_trabajo_id bigint)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_user uuid := auth.uid();
  v_trabajo public.trabajos%ROWTYPE;
  v_etapa jsonb;
  v_req jsonb;
  v_min integer;
  v_total integer;
  v_id uuid;
  v_contenido jsonb;
BEGIN
  IF v_user IS NULL THEN RAISE EXCEPTION 'Sesión no válida'; END IF;
  SELECT t.* INTO v_trabajo FROM public.trabajos t
    JOIN public.tecnicos te ON te.id=t.tecnico_id
    JOIN public.perfiles p ON p.id=te.usuario_id
    WHERE t.id=p_trabajo_id AND te.usuario_id=v_user AND te.activo IS TRUE AND p.rol='tecnico' AND p.activo IS TRUE FOR UPDATE OF t;
  IF NOT FOUND THEN RAISE EXCEPTION 'Trabajo no autorizado'; END IF;
  IF v_trabajo.checklist_version_id IS NULL THEN RAISE EXCEPTION 'El trabajo no tiene checklist publicado'; END IF;
  IF EXISTS (SELECT 1 FROM public.ft_envios_revision WHERE trabajo_id=p_trabajo_id) THEN
    RAISE EXCEPTION 'Este trabajo ya fue enviado a revisión'; END IF;
  SELECT v.contenido INTO v_contenido FROM public.ft_checklist_versiones v
    WHERE v.id=v_trabajo.checklist_version_id AND v.tipo_proyecto_id=v_trabajo.tipo_proyecto_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Versión incorrecta'; END IF;
  FOR v_etapa IN SELECT value FROM jsonb_array_elements(coalesce(v_contenido->'etapas','[]'::jsonb)) LOOP
    FOR v_req IN SELECT value FROM jsonb_array_elements(coalesce(v_etapa->'requisitos','[]'::jsonb)) LOOP
      IF COALESCE((v_req->>'obligatorio')::boolean, true) THEN
        v_min := GREATEST(1,COALESCE((v_req->>'min_fotos')::integer,1));
        SELECT count(*) INTO v_total FROM public.ft_evidencias_fotos f
          WHERE f.trabajo_id=p_trabajo_id AND f.checklist_version_id=v_trabajo.checklist_version_id
          AND f.requisito_id=(v_req->>'id')::uuid;
        IF v_total < v_min THEN RAISE EXCEPTION 'Faltan fotos obligatorias en el requisito: %',v_req->>'titulo'; END IF;
      END IF;
    END LOOP;
  END LOOP;
  INSERT INTO public.ft_envios_revision(trabajo_id,checklist_version_id,enviado_por)
    VALUES (p_trabajo_id,v_trabajo.checklist_version_id,v_user) RETURNING id INTO v_id;
  RETURN v_id;
END; $function$
;

CREATE OR REPLACE FUNCTION public.ft_reenviar_correcciones(p_trabajo_id bigint)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE v_envio public.ft_envios_revision%ROWTYPE;
BEGIN
 SELECT e.* INTO v_envio FROM public.ft_envios_revision e WHERE e.trabajo_id=p_trabajo_id FOR UPDATE;
 IF NOT FOUND OR v_envio.estado <> 'correccion' THEN RAISE EXCEPTION 'Trabajo no habilitado para corrección'; END IF;
 IF NOT EXISTS (SELECT 1 FROM public.trabajos t JOIN public.tecnicos te ON te.id=t.tecnico_id
   JOIN public.perfiles p ON p.id=te.usuario_id
   WHERE t.id=p_trabajo_id AND te.usuario_id=auth.uid() AND te.activo IS TRUE AND p.rol='tecnico' AND p.activo) THEN
   RAISE EXCEPTION 'Técnico no autorizado'; END IF;
 IF EXISTS (SELECT 1 FROM public.ft_evidencias_fotos WHERE trabajo_id=p_trabajo_id AND estado='observada') THEN
   RAISE EXCEPTION 'Aún quedan fotos observadas sin corregir'; END IF;
 IF NOT EXISTS (SELECT 1 FROM public.ft_evidencias_fotos WHERE trabajo_id=p_trabajo_id AND estado='pendiente_revision') THEN
   RAISE EXCEPTION 'No hay correcciones nuevas que reenviar'; END IF;
 UPDATE public.ft_envios_revision SET estado='enviado',enviado_en=now(),revisado_en=NULL WHERE id=v_envio.id;
END; $function$
;
COMMIT;
