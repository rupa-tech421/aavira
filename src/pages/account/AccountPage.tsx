import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export function AccountPage() {
  const { user, profile, isAdmin, updateProfile, signOut } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setFullName(profile?.full_name ?? '');
    setPhone(profile?.phone ?? '');
  }, [profile]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    setSaving(true);
    try {
      await updateProfile({ full_name: fullName, phone });
      setMessage('Profile details updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4DACB] pb-6">
        <div>
          <p className="text-xs tracking-[0.22em] text-[#965B5D] uppercase">
            Client Profile
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-normal text-[#2C1E18]">
            My Account
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 border border-[#965B5D] px-4 py-2 text-xs tracking-[0.16em] text-[#965B5D] uppercase transition-colors hover:bg-[#965B5D] hover:text-[#FAF7F2]"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Admin Dashboard
            </Link>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 border border-[#E4DACB] px-4 py-2 text-xs tracking-[0.16em] text-[#5E4B42] uppercase transition-colors hover:border-[#2C1E18] hover:text-[#2C1E18]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
        <div className="border border-[#E4DACB] bg-[#F3EDE3]/60 p-6">
          <p className="text-[11px] tracking-[0.18em] text-[#847066] uppercase">
            Account Status
          </p>
          <p className="mt-2 text-sm font-medium text-[#2C1E18]">
            {user?.email}
          </p>
          <p className="mt-2 inline-block border border-[#C9AD88] bg-[#FAF7F2] px-2.5 py-1 text-[11px] tracking-[0.14em] text-[#5E4B42] uppercase">
            Role: {profile?.role ?? 'customer'}
          </p>
          <div className="mt-6 border-t border-[#E4DACB] pt-4">
            <Link
              to="/reset-password"
              className="text-xs text-[#2C1E18] underline underline-offset-4 hover:text-[#965B5D]"
            >
              Change password
            </Link>
          </div>
        </div>

        <form
          onSubmit={handleSave}
          className="border border-[#E4DACB] bg-[#FAF7F2] p-6 sm:p-8 md:col-span-2"
        >
          <h2 className="font-editorial text-2xl text-[#2C1E18]">
            Personal Information
          </h2>

          {error && (
            <div
              role="alert"
              className="mt-4 border border-[#965B5D]/40 bg-[#965B5D]/10 px-4 py-3 text-xs text-[#965B5D]"
            >
              {error}
            </div>
          )}

          {message && (
            <div
              role="status"
              className="mt-4 border border-[#C9AD88] bg-[#F3EDE3] px-4 py-3 text-xs text-[#2C1E18]"
            >
              {message}
            </div>
          )}

          <div className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="profile-name"
                className="block text-xs tracking-[0.16em] text-[#5E4B42] uppercase"
              >
                Full Name
              </label>
              <input
                id="profile-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-2 w-full border border-[#E4DACB] bg-[#FAF7F2] px-4 py-3 text-sm text-[#2C1E18] focus:border-[#2C1E18] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="profile-phone"
                className="block text-xs tracking-[0.16em] text-[#5E4B42] uppercase"
              >
                Phone Number (Optional)
              </label>
              <input
                id="profile-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91"
                className="mt-2 w-full border border-[#E4DACB] bg-[#FAF7F2] px-4 py-3 text-sm text-[#2C1E18] focus:border-[#2C1E18] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="border border-[#2C1E18] bg-[#2C1E18] px-7 py-3 text-xs tracking-[0.18em] text-[#FAF7F2] uppercase transition-colors hover:bg-[#5E4B42] disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
