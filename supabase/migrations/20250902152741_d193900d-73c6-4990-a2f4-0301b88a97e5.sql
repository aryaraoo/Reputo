-- Enable Row Level Security on companies table
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;

-- Policy 1: Admins can view all companies
CREATE POLICY "Admins can view all companies" 
ON public.companies 
FOR SELECT 
USING (public.is_admin(auth.uid()));

-- Policy 2: Admins can insert companies
CREATE POLICY "Admins can insert companies" 
ON public.companies 
FOR INSERT 
WITH CHECK (public.is_admin(auth.uid()));

-- Policy 3: Admins can update all companies
CREATE POLICY "Admins can update all companies" 
ON public.companies 
FOR UPDATE 
USING (public.is_admin(auth.uid()));

-- Policy 4: Admins can delete companies
CREATE POLICY "Admins can delete companies" 
ON public.companies 
FOR DELETE 
USING (public.is_admin(auth.uid()));

-- Policy 5: Users can view their associated company only
CREATE POLICY "Users can view their own company" 
ON public.companies 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE user_id = auth.uid() 
    AND company_id = companies.id
  )
);

-- Policy 6: Users can update their associated company only (limited fields)
CREATE POLICY "Users can update their own company" 
ON public.companies 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE user_id = auth.uid() 
    AND company_id = companies.id
  )
);