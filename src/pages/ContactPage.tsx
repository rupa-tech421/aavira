import { useState, type FormEvent } from 'react';
import { isSupabaseConfigured } from '../lib/supabase';
import { contactService } from '../services/contactService';

export function ContactPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (subject.trim().length < 2) {
      setError('Please provide a subject for your inquiry.');
      return;
    }
    if (message.trim().length < 5) {
      setError('Please enter a message of at least 5 characters.');
      return;
    }

    if (!isSupabaseConfigured) {
      setError(
        'Supabase is not configured yet. Connect your Supabase credentials in .env to submit contact inquiries.'
      );
      return;
    }

    setSubmitting(true);
    try {
      await contactService.submitMessage({
        full_name: fullName,
        email,
        phone,
        subject,
        message,
      });
      setSuccess(true);
      setFullName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to submit your message right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="text-xs tracking-[0.24em] text-[#965B5D] uppercase">
            Client Concierge
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-normal text-[#2C1E18] sm:text-5xl">
            Contact Aavira
          </h1>
          <p className="mt-5 text-sm leading-relaxed text-[#5E4B42]">
            Share inquiries regarding silhouettes, sizing guidance, or seasonal
            capsule previews. Messages are stored securely in our private client log
            and reviewed solely by authorized Aavira administrators.
          </p>

          <div className="mt-8 space-y-4 border-t border-[#E4DACB] pt-6 text-xs text-[#5E4B42]">
            <div>
              <p className="tracking-[0.16em] text-[#847066] uppercase">
                Concierge Hours
              </p>
              <p className="mt-1">Monday – Saturday · 10:30 AM – 7:00 PM IST</p>
            </div>
            <div>
              <p className="tracking-[0.16em] text-[#847066] uppercase">
                Demonstration Notice
              </p>
              <p className="mt-1">
                This form connects to the Supabase <code className="bg-[#F3EDE3] px-1">contact_messages</code>{' '}
                table with private admin-only read access.
              </p>
            </div>
          </div>
        </div>

        <div className="border border-[#E4DACB] bg-[#FAF7F2] p-8 sm:p-10 lg:col-span-7">
          {error && (
            <div
              role="alert"
              className="mb-6 border border-[#965B5D]/40 bg-[#965B5D]/10 px-4 py-3 text-xs text-[#965B5D]"
            >
              {error}
            </div>
          )}

          {success && (
            <div
              role="status"
              className="mb-6 border border-[#C9AD88] bg-[#F3EDE3] px-4 py-4 text-xs leading-relaxed text-[#2C1E18]"
            >
              Thank you for contacting Aavira. Your message has been recorded securely.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-xs tracking-[0.16em] text-[#5E4B42] uppercase"
                >
                  Full Name *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-2 w-full border border-[#E4DACB] bg-[#FAF7F2] px-4 py-3 text-sm text-[#2C1E18] focus:border-[#2C1E18] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-xs tracking-[0.16em] text-[#5E4B42] uppercase"
                >
                  Email *
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-2 w-full border border-[#E4DACB] bg-[#FAF7F2] px-4 py-3 text-sm text-[#2C1E18] focus:border-[#2C1E18] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-phone"
                  className="block text-xs tracking-[0.16em] text-[#5E4B42] uppercase"
                >
                  Phone (Optional)
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91"
                  className="mt-2 w-full border border-[#E4DACB] bg-[#FAF7F2] px-4 py-3 text-sm text-[#2C1E18] focus:border-[#2C1E18] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block text-xs tracking-[0.16em] text-[#5E4B42] uppercase"
                >
                  Subject *
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-2 w-full border border-[#E4DACB] bg-[#FAF7F2] px-4 py-3 text-sm text-[#2C1E18] focus:border-[#2C1E18] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-xs tracking-[0.16em] text-[#5E4B42] uppercase"
              >
                Message *
              </label>
              <textarea
                id="contact-message"
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="mt-2 w-full border border-[#E4DACB] bg-[#FAF7F2] px-4 py-3 text-sm text-[#2C1E18] focus:border-[#2C1E18] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full border border-[#2C1E18] bg-[#2C1E18] py-3.5 text-xs tracking-[0.2em] text-[#FAF7F2] uppercase transition-colors hover:bg-[#5E4B42] disabled:opacity-50"
            >
              {submitting ? 'Sending Inquiry...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
