
DROP POLICY "Anyone can submit an inquiry" ON public.inquiries;
CREATE POLICY "Anyone can submit a valid inquiry" ON public.inquiries
  FOR INSERT
  WITH CHECK (
    char_length(parent_name) BETWEEN 1 AND 120
    AND char_length(email) BETWEEN 3 AND 200
    AND email LIKE '%_@_%.__%'
    AND (message IS NULL OR char_length(message) <= 2000)
  );
