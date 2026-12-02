import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { authService } from '../../services/authService';

export function ResetPasswordPage() {
  const { isConfigured } = useAuth();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isConfigured) {
      setError('Supabase is not configured.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await authService.updatePassword(password);
      setSuccess(true);
      setTimeout(() => navigate('/account'), 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <div className="border border-[#E4DACB] bg-[#FAF7F2] p-8 sm:p-10">
        <p className="text-center text-xs tracking-[0.24em] text-[#965B5D] uppercase">
          Security Update
        </p>
        <h1 className="mt-2 text-center font-editorial text-4xl font-normal text-[#2C1E18]">
          Set New Password
        </h1>

        {error && (
          <div
            role="alert"
            className="mt-6 border border-[#965B5D]/40 bg-[#965B5D]/10 px-4 py-3 text-xs text-[#965B5D]"
          >
            {error}
          </div>
        )}

        {success ? (
          <div
            role="status"
            className="mt-6 border border-[#C9AD88] bg-[#F3EDE3] px-4 py-4 text-xs text-[#2C1E18]"
          >
            Password updated successfully. Redirecting to your account...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label
                htmlFor="new-password"
                className="block text-xs tracking-[0.16em] text-[#5E4B42] uppercase"
              >
                New Password
              </label>
              <input
                id="new-password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-2 w-full border border-[#E4DACB] bg-[#FAF7F2] px-4 py-3 text-sm text-[#2C1E18] focus:border-[#2C1E18] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="confirm-new-password"
                className="block text-xs tracking-[0.16em] text-[#5E4B42] uppercase"
              >
                Confirm New Password
              </label>
              <input
                id="confirm-new-password"
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-2 w-full border border-[#E4DACB] bg-[#FAF7F2] px-4 py-3 text-sm text-[#2C1E18] focus:border-[#2C1E18] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full border border-[#2C1E18] bg-[#2C1E18] py-3.5 text-xs tracking-[0.2em] text-[#FAF7F2] uppercase transition-colors hover:bg-[#5E4B42] disabled:opacity-50"
            >
              {submitting ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-xs text-[#5E4B42]">
          <Link
            to="/login"
            className="text-[#2C1E18] underline underline-offset-4 hover:text-[#965B5D]"
          >
            Return to Sign In
          </Link>
        </p>
      </div>
    </section>
  );
}
