-- ==============================================================================
-- MEKTEPAI: DIRECTORS INITIAL BOOTSTRAP SCRIPT (SQL Editor)
-- ==============================================================================
-- Бұл скрипт мектептің алғашқы ресми Директор аккаунтын қауіпсіз құруға арналған.
-- Директор рөлі ашық тіркелуден БЕРІЛМЕЙДІ (қауіпсіздік талабы).
-- 
-- НҰСҚАУЛЫҚ:
-- 1. Төмендегі айнымалыларды мектеп деректерімен толтырыңыз:
--    - target_email: Директордың ресми поштасы
--    - target_password: Уақытша күрделі құпиясөз (кемінде 8 таңба)
--    - first_name: Директордың аты
--    - last_name: Директордың тегі
--    - school_name: Мектеп атауы (мысалы: "№17 IT-Лицей" немесе "№1 ЖОББМ")
-- 2. Supabase Dashboard -> SQL Editor ашып, скриптті орындаңыз (RUN).
-- ==============================================================================

do $$
declare
  -- ТӨМЕНДЕГІ АЙНЫМАЛЫЛАРДЫ НАҚТЫ ДЕРЕКТЕРМЕН ТОЛТЫРЫҢЫЗ:
  target_email text := 'REPLACE_WITH_DIRECTOR_EMAIL';       -- Мысалы: 'director@school17.kz'
  target_password text := 'REPLACE_WITH_STRONG_PASSWORD';   -- Кемінде 8 таңбалы құпия кілт
  target_first_name text := 'REPLACE_FIRST_NAME';           -- Директор аты
  target_last_name text := 'REPLACE_LAST_NAME';             -- Директор тегі
  target_school_name text := 'REPLACE_SCHOOL_NAME';         -- Мектеп атауы
  
  v_school_id uuid;
  v_user_id uuid;
  encrypted_pw text;
begin
  if target_email = 'REPLACE_WITH_DIRECTOR_EMAIL' or target_password = 'REPLACE_WITH_STRONG_PASSWORD' or length(target_password) < 8 then
    raise exception 'ҚАТЕ: Скриптті іске қоспас бұрын target_email және target_password (кемінде 8 таңба) айнымалыларын нақты деректермен толтырыңыз!';
  end if;
  -- 1. Мектеп жазбасын құру немесе анықтау
  select id into v_school_id from public.schools where name = target_school_name limit 1;
  if v_school_id is null then
    insert into public.schools (name) values (target_school_name) returning id into v_school_id;
  end if;

  -- 2. Құпиясөзді хэштеу
  encrypted_pw := crypt(target_password, gen_salt('bf'));

  -- 3. auth.users кестесінде пайдаланушы бар ма тексереміз
  select id into v_user_id from auth.users where email = target_email limit 1;

  if v_user_id is null then
    -- Жаңа auth пайдаланушысын құру
    v_user_id := gen_random_uuid();
    insert into auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at
    ) values (
      '00000000-0000-4000-8000-000000000000',
      v_user_id,
      'authenticated',
      'authenticated',
      target_email,
      encrypted_pw,
      now(),
      '{"provider":"email","providers":["email"]}',
      jsonb_build_object('full_name', target_first_name || ' ' || target_last_name, 'role', 'DIRECTOR'),
      now(),
      now()
    );
  else
    -- Пайдаланушы бұрын бар болса, құпиясөзін жаңартамыз
    update auth.users
    set encrypted_password = encrypted_pw,
        email_confirmed_at = coalesce(email_confirmed_at, now()),
        updated_at = now()
    where id = v_user_id;
  end if;

  -- 4. public.profiles кестесінде ресми DIRECTOR рөлін бекіту
  insert into public.profiles (
    user_id,
    school_id,
    role,
    first_name,
    last_name,
    preferred_language
  ) values (
    v_user_id,
    v_school_id,
    'DIRECTOR',
    target_first_name,
    target_last_name,
    'kk'
  )
  on conflict (user_id) do update
  set school_id = v_school_id,
      role = 'DIRECTOR',
      first_name = target_first_name,
      last_name = target_last_name;

  raise notice 'Директор аккаунты сәтті жасалды: % (Мектеп: %, ID: %)', target_email, target_school_name, v_school_id;
end;
$$;

