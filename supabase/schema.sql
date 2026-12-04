-- ============================================================================
-- RTC Taekwondo Academy — Complete Supabase PostgreSQL Schema, RLS & Seed Data
-- Run this script in the Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)
-- ============================================================================

-- 1. Extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 2. Updated-at trigger helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 3. Admin Profiles (linked to Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.admin_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL DEFAULT 'Academy Administrator',
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_admin_profiles_updated_at
  BEFORE UPDATE ON public.admin_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Server-side authorization check used across all RLS policies
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_profiles
    WHERE id = auth.uid()
      AND is_active = true
  );
$$;

-- 4. Site Settings (singleton row)
CREATE TABLE IF NOT EXISTS public.site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  academy_name TEXT NOT NULL DEFAULT 'Raibag Taekwondo Center',
  short_name TEXT NOT NULL DEFAULT 'RTC Taekwondo Academy',
  address TEXT NOT NULL,
  phone_display TEXT NOT NULL,
  phone_href TEXT NOT NULL,
  email TEXT NOT NULL,
  whatsapp_number TEXT NOT NULL,
  map_embed_url TEXT NOT NULL,
  instagram_url TEXT,
  youtube_url TEXT,
  facebook_url TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. Coach Profile
CREATE TABLE IF NOT EXISTS public.coach_profile (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  dan_rank TEXT NOT NULL,
  intro TEXT,
  biography TEXT NOT NULL,
  philosophy_quote TEXT,
  profile_image_url TEXT,
  secondary_image_1_url TEXT,
  secondary_image_2_url TEXT,
  credentials JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_published BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_coach_profile_updated_at
  BEFORE UPDATE ON public.coach_profile
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 6. Hero Slideshow
CREATE TABLE IF NOT EXISTS public.hero_slides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  heading TEXT,
  description TEXT,
  button_text TEXT,
  button_link TEXT,
  image_url TEXT NOT NULL,
  storage_path TEXT,
  object_position TEXT NOT NULL DEFAULT 'center center',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_hero_slides_published_order
  ON public.hero_slides (is_published, display_order);

CREATE TRIGGER trg_hero_slides_updated_at
  BEFORE UPDATE ON public.hero_slides
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 7. Homepage Features (Academy Highlights & Why Choose RTC)
CREATE TABLE IF NOT EXISTS public.homepage_features (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_type TEXT NOT NULL CHECK (section_type IN ('highlight', 'why_choose')),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon_name TEXT NOT NULL DEFAULT 'FaAward',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_homepage_features_section_order
  ON public.homepage_features (section_type, is_published, display_order);

CREATE TRIGGER trg_homepage_features_updated_at
  BEFORE UPDATE ON public.homepage_features
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 8. Training Programs
CREATE TABLE IF NOT EXISTS public.programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  age_group TEXT,
  description TEXT NOT NULL,
  training_details TEXT,
  image_url TEXT,
  storage_path TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_programs_published_order
  ON public.programs (is_published, display_order);

CREATE TRIGGER trg_programs_updated_at
  BEFORE UPDATE ON public.programs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 9. Student Stories
CREATE TABLE IF NOT EXISTS public.student_stories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_name TEXT NOT NULL,
  role_or_title TEXT NOT NULL DEFAULT 'Student',
  achievement TEXT,
  story TEXT,
  testimonial TEXT NOT NULL,
  image_url TEXT,
  storage_path TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_student_stories_published_order
  ON public.student_stories (is_published, display_order);

CREATE TRIGGER trg_student_stories_updated_at
  BEFORE UPDATE ON public.student_stories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 10. Achievements & Events
CREATE TABLE IF NOT EXISTS public.achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  competition_name TEXT NOT NULL,
  student_name TEXT NOT NULL,
  competition_date DATE,
  medal_award TEXT,
  description TEXT,
  certificate_image_url TEXT,
  certificate_storage_path TEXT,
  event_image_url TEXT,
  event_storage_path TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_achievements_published_date
  ON public.achievements (is_published, display_order, competition_date DESC);

CREATE TRIGGER trg_achievements_updated_at
  BEFORE UPDATE ON public.achievements
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 11. Gallery Images
CREATE TABLE IF NOT EXISTS public.gallery_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT NOT NULL,
  storage_path TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_gallery_images_published_order
  ON public.gallery_images (is_published, display_order, created_at DESC);

CREATE TRIGGER trg_gallery_images_updated_at
  BEFORE UPDATE ON public.gallery_images
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coach_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hero_slides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homepage_features ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_stories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_images ENABLE ROW LEVEL SECURITY;

-- admin_profiles: users can read their own row; only active admins can manage
CREATE POLICY "Users can read own admin profile"
  ON public.admin_profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid());

CREATE POLICY "Admins can manage admin profiles"
  ON public.admin_profiles FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- site_settings: public read, admin write
CREATE POLICY "Public can read site settings"
  ON public.site_settings FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can manage site settings"
  ON public.site_settings FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- coach_profile: public read published, admin full access
CREATE POLICY "Public can read published coach profile"
  ON public.coach_profile FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admins can manage coach profile"
  ON public.coach_profile FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- hero_slides
CREATE POLICY "Public can read published hero slides"
  ON public.hero_slides FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admins can manage hero slides"
  ON public.hero_slides FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- homepage_features
CREATE POLICY "Public can read published homepage features"
  ON public.homepage_features FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admins can manage homepage features"
  ON public.homepage_features FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- programs
CREATE POLICY "Public can read published programs"
  ON public.programs FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admins can manage programs"
  ON public.programs FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- student_stories
CREATE POLICY "Public can read published student stories"
  ON public.student_stories FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admins can manage student stories"
  ON public.student_stories FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- achievements
CREATE POLICY "Public can read published achievements"
  ON public.achievements FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admins can manage achievements"
  ON public.achievements FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- gallery_images
CREATE POLICY "Public can read published gallery images"
  ON public.gallery_images FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admins can manage gallery images"
  ON public.gallery_images FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================================================
-- STORAGE BUCKET & POLICIES
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'rtc-media',
  'rtc-media',
  true,
  5242880, -- 5 MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public can view rtc-media"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'rtc-media');

CREATE POLICY "Admins can upload to rtc-media"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'rtc-media' AND public.is_admin());

CREATE POLICY "Admins can update rtc-media"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'rtc-media' AND public.is_admin())
  WITH CHECK (bucket_id = 'rtc-media' AND public.is_admin());

CREATE POLICY "Admins can delete from rtc-media"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'rtc-media' AND public.is_admin());

-- ============================================================================
-- INITIAL SEED DATA (Preserving Existing RTC Content)
-- ============================================================================

INSERT INTO public.site_settings (
  academy_name,
  short_name,
  address,
  phone_display,
  phone_href,
  email,
  whatsapp_number,
  map_embed_url,
  instagram_url,
  youtube_url,
  facebook_url
)
SELECT
  'Raibag Taekwondo Center',
  'RTC Taekwondo Academy',
  'Mahadev Mangal Karyalay, Siddheshwar Galli, Raibag-591317',
  '+91 9945634099',
  'tel:+919945634099',
  'prartanajd1703@gmail.com',
  '919945634099',
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3898.460817385956!2d74.76777360000001!3d16.4910221!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bc0c5002ac906e5%3A0xd2d2fa73fe7de92f!2sRaibag%20Taekwondo%20Centre%20-%20RTC!5e0!3m2!1sen!2sin!4v1743537987259!5m2!1sen!2sin',
  'https://www.instagram.com/raibag_taekwondo_center?igsh=eDJhMG1iMnE5eTRv',
  'https://youtube.com/@raibagtaekwondocentre?si=BY98ZSDtxUB2blx2',
  'https://www.facebook.com/share/17sTqNP3id/'
WHERE NOT EXISTS (SELECT 1 FROM public.site_settings);

INSERT INTO public.coach_profile (
  name,
  dan_rank,
  intro,
  biography,
  philosophy_quote,
  profile_image_url,
  secondary_image_1_url,
  secondary_image_2_url,
  credentials,
  is_published
)
SELECT
  'Master Jaidipp Desae',
  '3rd Dan Black Belt',
  'The heart and soul of Raibag Taekwondo Center, dedicated to shaping disciplined, confident, and resilient martial artists across every age group.',
  E'Master Jaidipp Desae is the heart and soul of the Raibag Taekwondo Center. With over 15 years of dedicated teaching experience, he has trained thousands of students ranging from absolute beginners to national-level competitors.\n\nHis philosophy blends the ancient, disciplined art of traditional Taekwondo with modern sports science, ensuring every student develops physical power alongside unshakeable mental fortitude.',
  'My mission is to empower every student with the skills, discipline, and confidence to succeed both on and off the mat.',
  '/Coach.jpeg',
  '/coach3.jpeg',
  '/coach2.jpeg',
  '[
    {"icon": "FaGraduationCap", "title": "WTF Certified", "description": "World Taekwondo Federation globally certified Instructor."},
    {"icon": "FaTrophy", "title": "National Level", "description": "Former National Level Competitor with multiple accolades."},
    {"icon": "FaHandshake", "title": "Youth Development", "description": "Specializes in building unparalleled confidence in children and teens."},
    {"icon": "FaMedal", "title": "15+ Years", "description": "Decades of dedicated coaching and martial arts leadership experience."}
  ]'::jsonb,
  true
WHERE NOT EXISTS (SELECT 1 FROM public.coach_profile);

INSERT INTO public.hero_slides (heading, description, button_text, button_link, image_url, object_position, display_order, is_published)
SELECT * FROM (
  VALUES
    ('DISCIPLINE. STRENGTH. EXCELLENCE.', 'Build confidence, develop discipline, and unlock your potential through the art of Taekwondo.', 'Start Your Journey', '/contact', '/slide1.jpeg', 'center top', 1, true),
    ('DISCIPLINE. STRENGTH. EXCELLENCE.', 'Build confidence, develop discipline, and unlock your potential through the art of Taekwondo.', 'Start Your Journey', '/contact', '/slide2.jpeg', 'center top', 2, true),
    ('DISCIPLINE. STRENGTH. EXCELLENCE.', 'Build confidence, develop discipline, and unlock your potential through the art of Taekwondo.', 'Start Your Journey', '/contact', '/slide3.jpeg', 'center center', 3, true),
    ('DISCIPLINE. STRENGTH. EXCELLENCE.', 'Build confidence, develop discipline, and unlock your potential through the art of Taekwondo.', 'Start Your Journey', '/contact', '/slide4.jpeg', 'center center', 4, true)
) AS v(heading, description, button_text, button_link, image_url, object_position, display_order, is_published)
WHERE NOT EXISTS (SELECT 1 FROM public.hero_slides);

INSERT INTO public.homepage_features (section_type, title, description, icon_name, display_order, is_published)
SELECT * FROM (
  VALUES
    ('highlight', 'Experienced Coaching', '15+ years under 3rd Dan Black Belt Master Jaidipp Desae', 'FaUserTie', 1, true),
    ('highlight', 'Structured Training', 'Progressive belt curriculum from fundamentals to black belt', 'FaLayerGroup', 2, true),
    ('highlight', 'Student Development', '1,500+ kids trained in focus, respect, and resilience', 'FaUsers', 3, true),
    ('highlight', 'Taekwondo Excellence', 'WTF-certified instruction with national-level standards', 'FaAward', 4, true),
    ('why_choose', 'Expert Coaching', 'Train under a World Taekwondo Federation certified 3rd Dan Black Belt with over 15 years of dedicated teaching experience.', 'FaUserTie', 1, true),
    ('why_choose', 'Discipline & Confidence', 'Cultivate focus, patience, and self-assurance that empower students both on the mat and in everyday life.', 'FaBrain', 2, true),
    ('why_choose', 'Fitness & Self-Defence', 'Build real-world self-defense capability alongside strength, flexibility, and cardiovascular endurance.', 'FaFistRaised', 3, true),
    ('why_choose', 'Personal Development', 'Grow through structured belt progression, clear goal-setting, and a supportive martial arts community.', 'FaCompass', 4, true)
) AS v(section_type, title, description, icon_name, display_order, is_published)
WHERE NOT EXISTS (SELECT 1 FROM public.homepage_features);

INSERT INTO public.programs (title, age_group, description, training_details, image_url, display_order, is_published)
SELECT * FROM (
  VALUES
    ('Children''s Training', 'Ages 7–12 Years', 'Fun and engaging classes for children aged 7-12, focusing on discipline, coordination, and foundational Taekwondo skills.', 'Focuses on motor skills, respect, focus, and foundational poomsae & kicking techniques.', '/Children.jpeg', 1, true),
    ('Teens Training', 'Teens & Adults', 'Comprehensive training for teens and adults to build physical strength, agility, mental focus, and practical self-defense skills.', 'Includes sparring conditioning, self-defense drills, belt progression, and physical fitness.', '/Teens.jpeg', 2, true),
    ('Training Camps', 'Seasonal Intensive', 'An intensive Taekwondo summer camp focused on skill development, discipline, fitness, and tournament preparation.', 'Intensive multi-week camps preparing athletes for district, state, and national competitions.', '/Camp.jpeg', 3, true)
) AS v(title, age_group, description, training_details, image_url, display_order, is_published)
WHERE NOT EXISTS (SELECT 1 FROM public.programs);

INSERT INTO public.student_stories (student_name, role_or_title, testimonial, display_order, is_published)
SELECT * FROM (
  VALUES
    ('Partana J Desae', 'Student', 'RTC Taekwondo has changed my life. I am more confident and focused.', 1, true),
    ('Karan J Desae', 'Student', 'Great instructors and a welcoming community.', 2, true),
    ('Emily R.', 'Alumni', 'The discipline I learned here helped me achieve my black belt and excel in my career.', 3, true)
) AS v(student_name, role_or_title, testimonial, display_order, is_published)
WHERE NOT EXISTS (SELECT 1 FROM public.student_stories);
