import { requireSupabase } from '../lib/supabase';
import type { Profile } from '../types/database';

export interface SignUpPayload {
  email: string;
  password: string;
  fullName: string;
}

export interface SignInPayload {
  email: string;
  password: string;
}

export interface UpdateProfilePayload {
  full_name: string;
  phone: string;
}

export const authService = {
  async signUp({ email, password, fullName }: SignUpPayload) {
    const supabase = requireSupabase();
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
        },
      },
    });
    if (error) throw error;
    return data;
  },

  async signIn({ email, password }: SignInPayload) {
    const supabase = requireSupabase();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw error;
    return data;
  },

  async signOut() {
    const supabase = requireSupabase();
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  async requestPasswordReset(email: string) {
    const supabase = requireSupabase();
    const redirectTo = `${window.location.origin}/reset-password`;
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo,
    });
    if (error) throw error;
  },

  async updatePassword(newPassword: string) {
    const supabase = requireSupabase();
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    if (error) throw error;
  },

  async fetchProfile(userId: string): Promise<Profile | null> {
    const supabase = requireSupabase();
    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, full_name, phone, role, created_at, updated_at')
      .eq('id', userId)
      .maybeSingle();

    if (error) throw error;
    return data as Profile | null;
  },

  async updateProfile(userId: string, payload: UpdateProfilePayload): Promise<Profile> {
    const supabase = requireSupabase();
    const { data, error } = await supabase
      .from('profiles')
      .update({
        full_name: payload.full_name.trim(),
        phone: payload.phone.trim() || null,
      })
      .eq('id', userId)
      .select('id, email, full_name, phone, role, created_at, updated_at')
      .single();

    if (error) throw error;
    return data as Profile;
  },
};
