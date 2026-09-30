create schema if not exists extensions;
create extension if not exists vector with schema extensions;

alter table public.knowledge_documents
  add column description text not null default '',
  add column file_name text not null default '',
  add column file_type text not null default 'PDF',
  add column file_size bigint not null default 0,
  add column document_type text not null default 'OTHER',
  add column status text not null default 'UPLOADING',
  add column subject_id uuid references public.subjects(id) on delete set null,
  add column class_id uuid references public.classes(id) on delete set null,
  add column tags text[] not null default '{}',
  add column version integer not null default 1,
  add column updated_at timestamptz not null default now();

alter table public.knowledge_documents alter column published_at type timestamptz using published_at::timestamptz;
alter table public.knowledge_documents alter column file_type set not null;
alter table public.knowledge_documents alter column status set not null;
alter table public.knowledge_documents add constraint knowledge_documents_file_type_check check (file_type in ('PDF','DOCX','TXT','MD'));
alter table public.knowledge_documents add constraint knowledge_documents_document_type_check check (document_type in ('SCHOOL_RULE','ANNOUNCEMENT','CURRICULUM','SUBJECT_MATERIAL','POLICY','FAQ','EVENT','GUIDE','OTHER'));
alter table public.knowledge_documents add constraint knowledge_documents_status_check check (status in ('UPLOADING','PROCESSING','READY','FAILED','ARCHIVED'));
alter table public.knowledge_documents add constraint knowledge_documents_visibility_check check (visibility in ('SCHOOL','TEACHERS','STUDENTS','PARENTS','PRIVATE'));
alter table public.knowledge_documents add constraint knowledge_documents_file_size_check check (file_size >= 0);
alter table public.knowledge_documents add constraint knowledge_documents_version_check check (version > 0);

update public.knowledge_documents
set file_name = case when file_name = '' then regexp_replace(storage_path, '^.*/', '') else file_name end,
    file_type = case when lower(storage_path) like '%.docx' then 'DOCX' when lower(storage_path) like '%.txt' then 'TXT' when lower(storage_path) like '%.md' then 'MD' else 'PDF' end,
    status = 'FAILED',
    updated_at = now();

drop policy if exists "role scoped knowledge documents" on public.knowledge_documents;
create policy "school members read permitted knowledge documents"
on public.knowledge_documents for select to authenticated
using (
  school_id = (select public.current_school_id()) and (
    (select public.current_role()) = 'DIRECTOR'
    or ((select public.current_role()) = 'DEPUTY' and visibility <> 'PRIVATE' and document_type in ('SCHOOL_RULE','ANNOUNCEMENT','POLICY','FAQ','EVENT','GUIDE'))
    or ((select public.current_role()) = 'TEACHER' and (
      visibility in ('SCHOOL','TEACHERS')
      or uploaded_by = (select auth.uid())
    ))
    or ((select public.current_role()) = 'STUDENT' and status = 'READY' and published_at is not null and visibility in ('SCHOOL','STUDENTS'))
    or ((select public.current_role()) = 'PARENT' and status = 'READY' and published_at is not null and visibility in ('SCHOOL','PARENTS'))
  )
);

create policy "school staff upload knowledge documents"
on public.knowledge_documents for insert to authenticated
with check (
  school_id = (select public.current_school_id())
  and uploaded_by = (select auth.uid())
  and (select public.current_role()) in ('TEACHER','DEPUTY','DIRECTOR')
);

create policy "school staff update permitted knowledge documents"
on public.knowledge_documents for update to authenticated
using (
  school_id = (select public.current_school_id()) and (
    (select public.current_role()) = 'DIRECTOR'
    or ((select public.current_role()) = 'DEPUTY' and visibility <> 'PRIVATE' and document_type in ('SCHOOL_RULE','ANNOUNCEMENT','POLICY','FAQ','EVENT','GUIDE'))
    or ((select public.current_role()) = 'TEACHER' and uploaded_by = (select auth.uid()) and document_type = 'SUBJECT_MATERIAL')
  )
)
with check (
  school_id = (select public.current_school_id()) and (
    (select public.current_role()) = 'DIRECTOR'
    or ((select public.current_role()) = 'DEPUTY' and visibility <> 'PRIVATE' and document_type in ('SCHOOL_RULE','ANNOUNCEMENT','POLICY','FAQ','EVENT','GUIDE'))
    or ((select public.current_role()) = 'TEACHER' and uploaded_by = (select auth.uid()) and document_type = 'SUBJECT_MATERIAL')
  )
);

create policy "school staff delete permitted knowledge documents"
on public.knowledge_documents for delete to authenticated
using (
  school_id = (select public.current_school_id()) and (
    (select public.current_role()) = 'DIRECTOR'
    or ((select public.current_role()) = 'DEPUTY' and visibility <> 'PRIVATE' and document_type in ('SCHOOL_RULE','ANNOUNCEMENT','POLICY','FAQ','EVENT','GUIDE'))
    or ((select public.current_role()) = 'TEACHER' and uploaded_by = (select auth.uid()) and document_type = 'SUBJECT_MATERIAL')
  )
);

create table public.knowledge_document_chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.knowledge_documents(id) on delete cascade,
  chunk_index integer not null check (chunk_index >= 0),
  content text not null,
  token_count integer not null check (token_count >= 0),
  metadata jsonb not null default '{}'::jsonb,
  embedding extensions.vector,
  created_at timestamptz not null default now(),
  unique (document_id, chunk_index)
);

create index knowledge_documents_school_status_idx on public.knowledge_documents(school_id,status,document_type);
create index knowledge_documents_school_subject_idx on public.knowledge_documents(school_id,subject_id) where subject_id is not null;
create index knowledge_documents_school_class_idx on public.knowledge_documents(school_id,class_id) where class_id is not null;
create index knowledge_documents_tags_idx on public.knowledge_documents using gin(tags);
create index knowledge_chunks_document_idx on public.knowledge_document_chunks(document_id,chunk_index);
alter table public.knowledge_document_chunks enable row level security;

create policy "users read chunks for permitted knowledge documents"
on public.knowledge_document_chunks for select to authenticated
using (exists (select 1 from public.knowledge_documents d where d.id = document_id));

create policy "school staff manage chunks for permitted knowledge documents"
on public.knowledge_document_chunks for all to authenticated
using (exists (
  select 1 from public.knowledge_documents d where d.id = document_id and (
    (select public.current_role()) = 'DIRECTOR'
    or ((select public.current_role()) = 'DEPUTY' and d.visibility <> 'PRIVATE' and d.document_type in ('SCHOOL_RULE','ANNOUNCEMENT','POLICY','FAQ','EVENT','GUIDE'))
    or ((select public.current_role()) = 'TEACHER' and d.uploaded_by = (select auth.uid()) and d.document_type = 'SUBJECT_MATERIAL')
  )
))
with check (exists (
  select 1 from public.knowledge_documents d where d.id = document_id and d.school_id = (select public.current_school_id()) and (
    (select public.current_role()) = 'DIRECTOR'
    or ((select public.current_role()) = 'DEPUTY' and d.visibility <> 'PRIVATE' and d.document_type in ('SCHOOL_RULE','ANNOUNCEMENT','POLICY','FAQ','EVENT','GUIDE'))
    or ((select public.current_role()) = 'TEACHER' and d.uploaded_by = (select auth.uid()) and d.document_type = 'SUBJECT_MATERIAL')
  )
));

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('knowledge-base','knowledge-base',false,26214400,array['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document','text/plain','text/markdown'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "school staff upload own knowledge files"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'knowledge-base'
  and exists (select 1 from public.knowledge_documents d where d.storage_path = name and d.school_id = (select public.current_school_id()) and d.uploaded_by = (select auth.uid()))
);

create policy "users read permitted knowledge files"
on storage.objects for select to authenticated
using (bucket_id = 'knowledge-base' and exists (select 1 from public.knowledge_documents d where d.storage_path = name));

create policy "school staff delete permitted knowledge files"
on storage.objects for delete to authenticated
using (bucket_id = 'knowledge-base' and exists (
  select 1 from public.knowledge_documents d where d.storage_path = name and (
    (select public.current_role()) = 'DIRECTOR'
    or ((select public.current_role()) = 'DEPUTY' and d.visibility <> 'PRIVATE' and d.document_type in ('SCHOOL_RULE','ANNOUNCEMENT','POLICY','FAQ','EVENT','GUIDE'))
    or ((select public.current_role()) = 'TEACHER' and d.uploaded_by = (select auth.uid()) and d.document_type = 'SUBJECT_MATERIAL')
  )
));

create or replace function public.audit_knowledge_document_change() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_document public.knowledge_documents;
  v_action text;
begin
  if tg_op = 'DELETE' then
    v_document := old;
    v_action := 'DOCUMENT_DELETED';
  elsif tg_op = 'INSERT' then
    v_document := new;
    v_action := 'DOCUMENT_UPLOADED';
  else
    v_document := new;
    if old.visibility is distinct from new.visibility then
      v_action := 'DOCUMENT_ACCESS_CHANGED';
    elsif old.published_at is null and new.published_at is not null then
      v_action := 'DOCUMENT_PUBLISHED';
    elsif new.status = 'ARCHIVED' and old.status is distinct from new.status then
      v_action := 'DOCUMENT_ARCHIVED';
    elsif new.status = 'PROCESSING' and old.status in ('READY','FAILED') then
      v_action := 'DOCUMENT_REPROCESSED';
    elsif old.title is distinct from new.title or old.description is distinct from new.description or old.document_type is distinct from new.document_type or old.subject_id is distinct from new.subject_id or old.class_id is distinct from new.class_id or old.tags is distinct from new.tags then
      v_action := 'DOCUMENT_UPDATED';
    else
      return new;
    end if;
  end if;

  insert into public.audit_logs_admin(school_id,actor_id,role,action,entity,entity_id,metadata)
  values (
    v_document.school_id,
    coalesce(auth.uid(),v_document.uploaded_by),
    coalesce(public.current_role(),'SYSTEM'),
    v_action,
    'knowledge_document',
    v_document.id,
    jsonb_build_object('title',v_document.title,'documentType',v_document.document_type,'visibility',v_document.visibility,'status',v_document.status)
  );
  return coalesce(new,old);
end;
$$;

create trigger knowledge_documents_audit
after insert or update or delete on public.knowledge_documents
for each row execute function public.audit_knowledge_document_change();

comment on column public.knowledge_document_chunks.embedding is 'Provider-neutral pgvector embedding; dimensions are selected by the configured embedding provider.';