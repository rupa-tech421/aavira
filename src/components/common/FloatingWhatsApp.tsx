const WHATSAPP_NUMBER = '917032786528';

const defaultMessage = encodeURIComponent(
  'Hello Aavira! I would like to know more about your collections.'
);

export function FloatingWhatsApp() {
  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${defaultMessage}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Aavira on WhatsApp"
      className="whatsapp-float whatsapp-pulse group fixed bottom-6 right-6 z-[100] flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl transition-transform hover:scale-110 focus:outline-none focus:ring-4 focus:ring-[#25D366]/30"
    >
      <svg
        viewBox="0 0 32 32"
        className="h-8 w-8"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M16.02 3C8.86 3 3.03 8.81 3.03 15.96c0 2.28.6 4.5 1.73 6.47L3 29l6.74-1.76a13 13 0 0 0 6.27 1.6h.01c7.15 0 12.97-5.82 12.97-12.97A12.9 12.9 0 0 0 16.02 3Zm0 23.65h-.01a10.7 10.7 0 0 1-5.45-1.5l-.39-.23-4 .1 1.07-3.9-.25-.4a10.7 10.7 0 0 1-1.65-5.76c0-5.91 4.8-10.72 10.7-10.72a10.65 10.65 0 0 1 7.58 3.15 10.65 10.65 0 0 1 3.14 7.59c0 5.91-4.8 10.72-10.74 10.72Zm5.88-8.03c-.32-.16-1.9-.94-2.2-1.05-.3-.1-.51-.16-.73.16-.21.32-.83 1.05-1.02 1.27-.19.21-.38.24-.7.08-.32-.16-1.36-.5-2.6-1.6-.96-.85-1.61-1.9-1.8-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.38.48-.57.16-.19.21-.32.32-.54.1-.21.05-.4-.03-.56-.08-.16-.73-1.76-1-2.4-.27-.63-.54-.53-.73-.54h-.62c-.21 0-.56.08-.86.4-.3.32-1.13 1.1-1.13 2.68 0 1.58 1.16 3.1 1.32 3.31.16.22 2.28 3.48 5.53 4.88.77.33 1.37.53 1.84.68.77.24 1.47.21 2.02.13.62-.09 1.9-.78 2.17-1.53.27-.75.27-1.4.19-1.53-.08-.13-.3-.21-.62-.37Z" />
      </svg>
      <span className="whatsapp-tooltip">
        Chat with us
      </span>
    </a>
  );
}