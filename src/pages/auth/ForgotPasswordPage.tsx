import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { authService } from '../../services/authService';

export function ForgotPasswordPage() {
  const { isConfigured } = useAuth();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isConfigured) {
      setError('Supabase is not configured. Add credentials in .env first.');
      return;
    }

    setSubmitting(true);
    try {
      await authService.requestPasswordReset(email);
      setSent(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not send password reset email.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <div className="border border-[#E4DACB] bg-[#FAF7F2] p-8 sm:p-10">
        <p className="text-center text-xs tracking-[0.24em] text-[#965B5D] uppercase">
          Account Recovery
        </p>
        <h1 className="mt-2 text-center font-editorial text-4xl font-normal text-[#2C1E18]">
          Reset Password
        </h1>
        <p className="mt-3 text-center text-xs leading-relaxed text-[#5E4B42]">
          Enter your registered email address and we will send you a secure reset link.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-6 border border-[#965B5D]/40 bg-[#965B5D]/10 px-4 py-3 text-xs text-[#965B5D]"
          >
            {error}
          </div>
        )}

        {sent ? (
          <div
            role="status"
            className="mt-6 border border-[#C9AD88] bg-[#F3EDE3] px-4 py-4 text-xs leading-relaxed text-[#2C1E18]"
          >
            If an account exists for <strong>{email}</strong>, a password reset link has
            been dispatched via Supabase Auth.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label
                htmlFor="reset-email"
                className="block text-xs tracking-[0.16em] text-[#5E4B42] uppercase"
              >
                Email Address
              </label>
              <input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2 w-full border border-[#E4DACB] bg-[#FAF7F2] px-4 py-3 text-sm text-[#2C1E18] focus:border-[#2C1E18] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full border border-[#2C1E18] bg-[#2C1E18] py-3.5 text-xs tracking-[0.2em] text-[#FAF7F2] uppercase transition-colors hover:bg-[#5E4B42] disabled:opacity-50"
            >
              {submitting ? 'Sending Link...' : 'Send Reset Link'}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-xs text-[#5E4B42]">
          <Link
            to="/login"
            className="text-[#2C1E18] underline underline-offset-4 hover:text-[#965B5D]"
          >
            Back to Sign In
          </Link>
        </p>
      </div>
    </section>
  );
}
