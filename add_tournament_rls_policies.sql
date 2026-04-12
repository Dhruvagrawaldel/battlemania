-- Add RLS policies for authenticated users to create/update/delete tournaments

-- Allow authenticated users to insert tournaments
CREATE POLICY "Authenticated users can create tournaments" ON public.tournaments
FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Allow authenticated users to update tournaments
CREATE POLICY "Authenticated users can update tournaments" ON public.tournaments
FOR UPDATE USING (auth.role() = 'authenticated');

-- Allow authenticated users to delete tournaments
CREATE POLICY "Authenticated users can delete tournaments" ON public.tournaments
FOR DELETE USING (auth.role() = 'authenticated');
