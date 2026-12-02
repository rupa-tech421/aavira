import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export function AdminRoute({ children }: { children: ReactNode }) {
  const { user, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-xs tracking-[0.2em] text-[#847066] uppercase">
          Verifying administrator access...
        </p>
      </div>
    );
  }

  if (!user) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirect}`} replace />;
  }

  if (!isAdmin) {
    return (
      <section className="mx-auto max-w-xl px-4 py-20 text-center">
        <ShieldAlert
          className="mx-auto h-10 w-10 text-[#965B5D]"
          strokeWidth={1.3}
          aria-hidden="true"
        />
        <h1 className="mt-4 font-editorial text-3xl text-[#2C1E18]">
          Administrator Access Required
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#5E4B42]">
          Your account does not hold administrator privileges. All administrative
          operations are enforced by database Row Level Security policies.
        </p>
        <div className="mt-8">
          <Link
            to="/account"
            className="inline-block border border-[#2C1E18] px-6 py-3 text-xs tracking-[0.18em] text-[#2C1E18] uppercase transition-colors hover:bg-[#2C1E18] hover:text-[#FAF7F2]"
          >
            Return to Account
          </Link>
        </div>
      </section>
    );
  }

  return <>{children}</>;
}
