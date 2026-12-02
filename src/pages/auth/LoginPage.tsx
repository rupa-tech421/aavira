import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { authService } from '../../services/authService';

export function LoginPage() {
  const { user, isConfigured } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const redirectTo = searchParams.get('redirect') || '/account';

  if (user) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isConfigured) {
      setError('Supabase is not configured. Add credentials in .env to sign in.');
      return;
    }

    setSubmitting(true);
    try {
      await authService.signIn({ email, password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <div className="border border-[#E4DACB] bg-[#FAF7F2] p-8 sm:p-10">
        <p className="text-center text-xs tracking-[0.24em] text-[#965B5D] uppercase">
          Client Account
        </p>
        <h1 className="mt-2 text-center font-editorial text-4xl font-normal text-[#2C1E18]">
          Sign In
        </h1>

        {error && (
          <div
            role="alert"
            className="mt-6 border border-[#965B5D]/40 bg-[#965B5D]/10 px-4 py-3 text-xs text-[#965B5D]"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label
              htmlFor="login-email"
              className="block text-xs tracking-[0.16em] text-[#5E4B42] uppercase"
            >
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 w-full border border-[#E4DACB] bg-[#FAF7F2] px-4 py-3 text-sm text-[#2C1E18] focus:border-[#2C1E18] focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="login-password"
                className="block text-xs tracking-[0.16em] text-[#5E4B42] uppercase"
              >
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-xs text-[#847066] underline-offset-4 hover:text-[#965B5D] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-2 w-full border border-[#E4DACB] bg-[#FAF7F2] px-4 py-3 text-sm text-[#2C1E18] focus:border-[#2C1E18] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full border border-[#2C1E18] bg-[#2C1E18] py-3.5 text-xs tracking-[0.2em] text-[#FAF7F2] uppercase transition-colors hover:bg-[#5E4B42] disabled:opacity-50"
          >
            {submitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#5E4B42]">
          New to Aavira?{' '}
          <Link
            to="/register"
            className="text-[#2C1E18] underline underline-offset-4 hover:text-[#965B5D]"
          >
            Create an account
          </Link>
        </p>
      </div>
    </section>
  );
}
