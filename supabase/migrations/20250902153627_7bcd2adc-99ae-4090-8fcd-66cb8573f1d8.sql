-- Add RLS policies for sales_conversations table to protect business conversation data

-- Policy 1: Users can view only their own sales conversations
CREATE POLICY "Users can view their own sales conversations" 
ON public.sales_conversations 
FOR SELECT 
USING (auth.uid() = user_id);

-- Policy 2: Users can insert only their own sales conversations
CREATE POLICY "Users can insert their own sales conversations" 
ON public.sales_conversations 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Policy 3: Users can update only their own sales conversations
CREATE POLICY "Users can update their own sales conversations" 
ON public.sales_conversations 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Policy 4: Users can delete only their own sales conversations
CREATE POLICY "Users can delete their own sales conversations" 
ON public.sales_conversations 
FOR DELETE 
USING (auth.uid() = user_id);

-- Policy 5: Admins can view all sales conversations
CREATE POLICY "Admins can view all sales conversations" 
ON public.sales_conversations 
FOR SELECT 
USING (public.is_admin(auth.uid()));

-- Policy 6: Admins can insert sales conversations for any user
CREATE POLICY "Admins can insert all sales conversations" 
ON public.sales_conversations 
FOR INSERT 
WITH CHECK (public.is_admin(auth.uid()));

-- Policy 7: Admins can update all sales conversations
CREATE POLICY "Admins can update all sales conversations" 
ON public.sales_conversations 
FOR UPDATE 
USING (public.is_admin(auth.uid()));

-- Policy 8: Admins can delete all sales conversations
CREATE POLICY "Admins can delete all sales conversations" 
ON public.sales_conversations 
FOR DELETE 
USING (public.is_admin(auth.uid()));