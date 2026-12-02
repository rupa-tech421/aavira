import { requireSupabase } from '../lib/supabase';

export const newsletterService = {
  async subscribe(email: string): Promise<void> {
    const supabase = requireSupabase();
    const normalized = email.trim().toLowerCase();
    const { error } = await supabase
      .from('newsletter_subscribers')
      .insert({ email: normalized });

    if (error) {
      if (error.code === '23505') {
        throw new Error('This email is already subscribed to Aavira updates.');
      }
      throw error;
    }
  },
};
