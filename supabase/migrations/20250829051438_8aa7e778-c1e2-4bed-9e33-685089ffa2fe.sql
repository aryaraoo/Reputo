-- Create admin user if not exists
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, confirmation_token, role)
VALUES (
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'::uuid,
  'admin@gmail.com',
  crypt('Admin@123', gen_salt('bf')),
  now(),
  now(),
  now(),
  '',
  'authenticated'
) ON CONFLICT (email) DO NOTHING;

-- Create admin profile
INSERT INTO public.profiles (user_id, display_name, role, created_at, updated_at)
VALUES (
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'::uuid,
  'Admin User',
  'admin',
  now(),
  now()
) ON CONFLICT (user_id) DO UPDATE SET
  role = 'admin',
  display_name = 'Admin User';

-- Add email validation function
CREATE OR REPLACE FUNCTION validate_email(email TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$';
END;
$$ LANGUAGE plpgsql;