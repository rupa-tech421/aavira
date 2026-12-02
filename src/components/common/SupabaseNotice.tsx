import { AlertCircle } from 'lucide-react';
import { isSupabaseConfigured } from '../../lib/supabase';

export function SupabaseNotice() {
  if (isSupabaseConfigured) {
    return null;
  }

  return (
    <div
      role="status"
      className="border-b border-[#E4DACB] bg-[#F3EDE3] px-4 py-2.5 text-xs text-[#5E4B42]"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 text-center">
        <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#965B5D]" aria-hidden="true" />
        <span>
          Supabase credentials are not configured yet. Copy{' '}
          <code className="bg-[#FAF7F2] px-1.5 py-0.5 text-[#2C1E18]">.env.example</code> to{' '}
          <code className="bg-[#FAF7F2] px-1.5 py-0.5 text-[#2C1E18]">.env</code> with{' '}
          <code className="bg-[#FAF7F2] px-1.5 py-0.5 text-[#2C1E18]">VITE_SUPABASE_URL</code> and{' '}
          <code className="bg-[#FAF7F2] px-1.5 py-0.5 text-[#2C1E18]">
            VITE_SUPABASE_ANON_KEY
          </code>{' '}
          (or{' '}
          <code className="bg-[#FAF7F2] px-1.5 py-0.5 text-[#2C1E18]">
            VITE_SUPABASE_PUBLISHABLE_KEY
          </code>
          ) to enable live catalog, authentication, and cart persistence.
        </span>
      </div>
    </div>
  );
}
