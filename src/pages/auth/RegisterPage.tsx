import { useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { authService } from '../../services/authService';

export function RegisterPage() {
  const { user, isConfigured } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (user) {
    return <Navigate to="/account" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!isConfigured) {
      setError('Supabase is not configured. Add credentials in .env to register.');
      return;
    }

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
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
      const data = await authService.signUp({ email, password, fullName });
      if (data.session) {
        setSuccess('Your Aavira account has been created.');
      } else {
        setSuccess(
          'Registration received. Please check your inbox to verify your email address before signing in.'
        );
      }
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <div className="border border-[#E4DACB] bg-[#FAF7F2] p-8 sm:p-10">
        <p className="text-center text-xs tracking-[0.24em] text-[#965B5D] uppercase">
          Join Aavira
        </p>
        <h1 className="mt-2 text-center font-editorial text-4xl font-normal text-[#2C1E18]">
          Create Account
        </h1>

        {error && (
          <div
            role="alert"
            className="mt-6 border border-[#965B5D]/40 bg-[#965B5D]/10 px-4 py-3 text-xs text-[#965B5D]"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mt-6 border border-[#C9AD88] bg-[#F3EDE3] px-4 py-3 text-xs text-[#2C1E18]"
          >
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label
              htmlFor="register-name"
              className="block text-xs tracking-[0.16em] text-[#5E4B42] uppercase"
            >
              Full Name
            </label>
            <input
              id="register-name"
              type="text"
              required
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-2 w-full border border-[#E4DACB] bg-[#FAF7F2] px-4 py-3 text-sm text-[#2C1E18] focus:border-[#2C1E18] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="block text-xs tracking-[0.16em] text-[#5E4B42] uppercase"
            >
              Email Address
            </label>
            <input
              id="register-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 w-full border border-[#E4DACB] bg-[#FAF7F2] px-4 py-3 text-sm text-[#2C1E18] focus:border-[#2C1E18] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="block text-xs tracking-[0.16em] text-[#5E4B42] uppercase"
            >
              Password
            </label>
            <input
              id="register-password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-2 w-full border border-[#E4DACB] bg-[#FAF7F2] px-4 py-3 text-sm text-[#2C1E18] focus:border-[#2C1E18] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="register-confirm-password"
              className="block text-xs tracking-[0.16em] text-[#5E4B42] uppercase"
            >
              Confirm Password
            </label>
            <input
              id="register-confirm-password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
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
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#5E4B42]">
          Already registered?{' '}
          <Link
            to="/login"
            className="text-[#2C1E18] underline underline-offset-4 hover:text-[#965B5D]"
          >
            Sign in
          </Link>
        </p>
      </div>
    </section>
  );
}
