
DROP TABLE IF EXISTS public.inquiries CASCADE;
DROP TABLE IF EXISTS public.fees CASCADE;
DROP TABLE IF EXISTS public.classes CASCADE;
DROP TABLE IF EXISTS public.schools CASCADE;

CREATE TABLE public.schools (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  external_id text UNIQUE NOT NULL,
  name text NOT NULL,
  branch_location text NOT NULL,
  syllabus_type text NOT NULL,
  grades_offered text NOT NULL,
  admissions_status text NOT NULL,
  available_seats integer NOT NULL DEFAULT 0,
  academic_fee numeric NOT NULL DEFAULT 0,
  sports_fee numeric NOT NULL DEFAULT 0,
  extracurricular_fee numeric NOT NULL DEFAULT 0,
  transport_fee numeric NOT NULL DEFAULT 0,
  trip_fee numeric NOT NULL DEFAULT 0,
  total_fee numeric NOT NULL DEFAULT 0,
  rating numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX schools_name_idx ON public.schools (name);

GRANT SELECT ON public.schools TO anon, authenticated;
GRANT ALL ON public.schools TO service_role;

ALTER TABLE public.schools ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Schools are publicly viewable"
  ON public.schools FOR SELECT
  USING (true);
