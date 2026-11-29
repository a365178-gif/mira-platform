import { HomePage } from './HomePage';
import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '../lib/supabase/server';

export default async function Page() {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) redirect('/explore');
  }
  return <HomePage />;
}
