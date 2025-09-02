-- Add RLS policies for business_metrics table to protect sensitive financial data

-- Policy 1: Users can view only their own business metrics
CREATE POLICY "Users can view their own business metrics" 
ON public.business_metrics 
FOR SELECT 
USING (auth.uid() = user_id);

-- Policy 2: Users can insert only their own business metrics
CREATE POLICY "Users can insert their own business metrics" 
ON public.business_metrics 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Policy 3: Users can update only their own business metrics
CREATE POLICY "Users can update their own business metrics" 
ON public.business_metrics 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Policy 4: Users can delete only their own business metrics
CREATE POLICY "Users can delete their own business metrics" 
ON public.business_metrics 
FOR DELETE 
USING (auth.uid() = user_id);

-- Policy 5: Admins can view all business metrics
CREATE POLICY "Admins can view all business metrics" 
ON public.business_metrics 
FOR SELECT 
USING (public.is_admin(auth.uid()));

-- Policy 6: Admins can insert business metrics for any user
CREATE POLICY "Admins can insert all business metrics" 
ON public.business_metrics 
FOR INSERT 
WITH CHECK (public.is_admin(auth.uid()));

-- Policy 7: Admins can update all business metrics
CREATE POLICY "Admins can update all business metrics" 
ON public.business_metrics 
FOR UPDATE 
USING (public.is_admin(auth.uid()));

-- Policy 8: Admins can delete all business metrics
CREATE POLICY "Admins can delete all business metrics" 
ON public.business_metrics 
FOR DELETE 
USING (public.is_admin(auth.uid()));