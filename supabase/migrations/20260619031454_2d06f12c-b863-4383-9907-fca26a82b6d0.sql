
create policy "Anyone can read school media files"
  on storage.objects for select
  to public
  using (bucket_id = 'school-media');

create policy "Admins upload school media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'school-media' and public.has_role(auth.uid(), 'admin'));

create policy "Admins update school media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'school-media' and public.has_role(auth.uid(), 'admin'));

create policy "Admins delete school media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'school-media' and public.has_role(auth.uid(), 'admin'));
