import { useState, type FormEvent } from 'react';
import { isSupabaseConfigured } from '../../lib/supabase';
import { newsletterService } from '../../services/newsletterService';

export function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus(null);

    if (!isSupabaseConfigured) {
      setStatus({
        type: 'error',
        text: 'Supabase is not configured yet. Connect .env to save newsletter subscriptions.',
      });
      return;
    }

    setSubmitting(true);
    try {
      await newsletterService.subscribe(email);
      setStatus({
        type: 'success',
        text: 'Thank you for joining the Aavira journal & seasonal preview list.',
      });
      setEmail('');
    } catch (err) {
      setStatus({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Unable to subscribe right now. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="border-t border-[#E4DACB] bg-[#EAE0D2]/50 px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs tracking-[0.24em] text-[#965B5D] uppercase">
          The Aavira Letter
        </p>
        <h2 className="mt-2 font-editorial text-3xl font-normal text-[#2C1E18] sm:text-4xl">
          Receive Seasonal Previews &amp; Atelier Notes
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#5E4B42]">
          Be the first to discover new handloom edits, trunk shows, and capsule releases.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mx-auto mt-8 flex max-w-lg flex-col gap-3 sm:flex-row"
        >
          <label htmlFor="newsletter-email" className="sr-only">
            Email address
          </label>
          <input
            id="newsletter-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            className="flex-1 border border-[#2C1E18]/30 bg-[#FAF7F2] px-4 py-3 text-sm text-[#2C1E18] placeholder:text-[#847066] focus:border-[#2C1E18] focus:outline-none"
          />
          <button
            type="submit"
            disabled={submitting}
            className="border border-[#2C1E18] bg-[#2C1E18] px-7 py-3 text-xs tracking-[0.2em] text-[#FAF7F2] uppercase transition-colors hover:bg-[#5E4B42] disabled:opacity-50"
          >
            {submitting ? 'Joining...' : 'Subscribe'}
          </button>
        </form>

        {status && (
          <p
            role={status.type === 'error' ? 'alert' : 'status'}
            className={`mt-4 text-xs ${
              status.type === 'error' ? 'text-[#965B5D]' : 'text-[#2C1E18]'
            }`}
          >
            {status.text}
          </p>
        )}
      </div>
    </section>
  );
}
