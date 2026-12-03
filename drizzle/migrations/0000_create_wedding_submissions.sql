CREATE TABLE public.wedding_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  bride_name text NOT NULL,
  groom_name text NOT NULL,
  bride_nickname text,
  groom_nickname text,
  couple_photo_path text,
  love_story text,
  bride_father text,
  bride_mother text,
  groom_father text,
  groom_mother text,
  grandparents text,
  wedding_date date NOT NULL,
  wedding_time text NOT NULL,
  venue_name text NOT NULL,
  venue_address text NOT NULL,
  maps_link text,
  ceremony_description text,
  family_tree boolean NOT NULL DEFAULT false,
  family_tree_notes text,
  gallery boolean NOT NULL DEFAULT false,
  gallery_photo_paths text[] NOT NULL DEFAULT '{}',
  additional_info text,
  contact_name text NOT NULL,
  contact_phone text NOT NULL,
  contact_email text,
  base_price integer NOT NULL DEFAULT 15500,
  total_price integer NOT NULL DEFAULT 15500
);
GRANT INSERT ON public.wedding_submissions TO anon, authenticated;
GRANT ALL ON public.wedding_submissions TO service_role;
ALTER TABLE public.wedding_submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can submit" ON public.wedding_submissions FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE OR REPLACE FUNCTION public.compute_wedding_price() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.base_price := 15500;
  NEW.total_price := 15500 + (CASE WHEN NEW.family_tree THEN 1500 ELSE 0 END) + (CASE WHEN NEW.gallery THEN 1500 ELSE 0 END);
  RETURN NEW;
END $$;
CREATE TRIGGER wedding_price BEFORE INSERT OR UPDATE ON public.wedding_submissions FOR EACH ROW EXECUTE FUNCTION public.compute_wedding_price();

CREATE TABLE public.wedding_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid NOT NULL REFERENCES public.wedding_submissions(id) ON DELETE CASCADE,
  position integer NOT NULL DEFAULT 0,
  event_name text NOT NULL,
  event_date date,
  event_time text,
  venue text,
  description text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.wedding_events TO anon, authenticated;
GRANT ALL ON public.wedding_events TO service_role;
ALTER TABLE public.wedding_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can add events" ON public.wedding_events FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE POLICY "Anyone can upload wedding photos" ON storage.objects FOR INSERT TO anon, authenticated WITH CHECK (bucket_id = 'wedding-photos');