-- Bucket privado para documentos del expediente.

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'documentos',
  'documentos',
  false,
  10485760,
  array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

-- El personal autenticado puede operar objetos del bucket.
-- Los actores cargan y descargan mediante el servidor con service_role,
-- después de validar su enlace tokenizado.

create policy "documentos_storage_select_staff"
  on storage.objects for select to authenticated
  using (bucket_id = 'documentos' and public.is_staff());

create policy "documentos_storage_insert_staff"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'documentos' and public.is_staff());

create policy "documentos_storage_update_staff"
  on storage.objects for update to authenticated
  using (bucket_id = 'documentos' and public.is_staff())
  with check (bucket_id = 'documentos' and public.is_staff());

create policy "documentos_storage_delete_staff"
  on storage.objects for delete to authenticated
  using (bucket_id = 'documentos' and public.is_staff());
