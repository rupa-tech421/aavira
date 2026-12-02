import { requireSupabase } from '../lib/supabase';

export interface ContactSubmission {
  full_name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}

export const contactService = {
  async submitMessage(payload: ContactSubmission): Promise<void> {
    const supabase = requireSupabase();
    const { error } = await supabase.from('contact_messages').insert({
      full_name: payload.full_name.trim(),
      email: payload.email.trim(),
      phone: payload.phone?.trim() || null,
      subject: payload.subject.trim(),
      message: payload.message.trim(),
    });

    if (error) throw error;
  },
};
