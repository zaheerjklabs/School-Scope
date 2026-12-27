-- Exact Initial Seed Data from government_school_data_collection.pdf
-- Status: Sample Dataset — Not Field Verified

INSERT INTO public.subjects (id, subject_name, display_order) VALUES
  (1, 'Kannada', 1),
  (2, 'English', 2),
  (3, 'Mathematics', 3),
  (4, 'Environmental Studies', 4),
  (5, 'Science', 5),
  (6, 'Social Science', 6),
  (7, 'Computer Basics', 7),
  (8, 'General Knowledge', 8),
  (9, 'Hindi', 9),
  (10, 'Physical Education', 10)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.schemes (id, scheme_name, display_order) VALUES
  (1, 'Free Textbooks', 1),
  (2, 'Free Uniforms', 2),
  (3, 'PM POSHAN', 3),
  (4, 'Ksheera Bhagya', 4),
  (5, 'Scholarship', 5),
  (6, 'Computer Facility', 6),
  (7, 'Free Shoes and Socks', 7)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.schools (school_code, school_name, location, student_strength, dataset_type, verification_status) VALUES
  (1, 'Government Primary School – Mahagaon Cross', 'Mahagaon Cross', 450, 'sample', 'Sample Dataset — Not Field Verified'),
  (2, 'Government Primary School – Gulbarga', 'Gulbarga', 420, 'sample', 'Sample Dataset — Not Field Verified'),
  (3, 'Government Primary School – Aland', 'Aland', 480, 'sample', 'Sample Dataset — Not Field Verified'),
  (4, 'Government Primary School – Jewargi', 'Jewargi', 410, 'sample', 'Sample Dataset — Not Field Verified'),
  (5, 'Government Primary School – Afzalpur', 'Afzalpur', 440, 'sample', 'Sample Dataset — Not Field Verified'),
  (6, 'Government Primary School – Sedam', 'Sedam', 460, 'sample', 'Sample Dataset — Not Field Verified'),
  (7, 'Government Primary School – Chittapur', 'Chittapur', 430, 'sample', 'Sample Dataset — Not Field Verified'),
  (8, 'Government Primary School – Shahabad', 'Shahabad', 500, 'sample', 'Sample Dataset — Not Field Verified'),
  (9, 'Government Primary School – Kamalapur', 'Kamalapur', 415, 'sample', 'Sample Dataset — Not Field Verified'),
  (10, 'Government Primary School – Kalaburagi', 'Kalaburagi', 470, 'sample', 'Sample Dataset — Not Field Verified')
ON CONFLICT (school_code) DO NOTHING;
