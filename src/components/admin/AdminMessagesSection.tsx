import { Trash2 } from 'lucide-react';
import { adminService } from '../../services/adminService';
import type { ContactMessage } from '../../types/database';

interface AdminMessagesSectionProps {
  messages: ContactMessage[];
  onRefresh: () => Promise<void>;
}

export function AdminMessagesSection({
  messages,
  onRefresh,
}: AdminMessagesSectionProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-editorial text-2xl text-[#2C1E18]">
          Contact Messages
        </h2>
        <p className="text-xs text-[#847066]">
          Private client inquiries protected by administrator-only RLS policies.
        </p>
      </div>

      {messages.length === 0 ? (
        <div className="border border-[#E4DACB] bg-[#FAF7F2] px-6 py-12 text-center text-sm text-[#847066]">
          No contact inquiries submitted yet.
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className="border border-[#E4DACB] bg-[#FAF7F2] p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-editorial text-xl text-[#2C1E18]">
                      {msg.subject}
                    </h3>
                    {!msg.is_read && (
                      <span className="bg-[#965B5D] px-2 py-0.5 text-[10px] tracking-[0.14em] text-[#FAF7F2] uppercase">
                        Unread
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[#847066]">
                    From <strong className="text-[#2C1E18]">{msg.full_name}</strong>{' '}
                    ({msg.email}
                    {msg.phone ? ` · ${msg.phone}` : ''}) ·{' '}
                    {new Date(msg.created_at).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      void adminService
                        .setMessageRead(msg.id, !msg.is_read)
                        .then(() => onRefresh())
                    }
                    className="border border-[#E4DACB] px-3 py-1 text-[11px] uppercase hover:border-[#2C1E18]"
                  >
                    Mark {msg.is_read ? 'Unread' : 'Read'}
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete message from ${msg.full_name}`}
                    onClick={() =>
                      void adminService
                        .deleteContactMessage(msg.id)
                        .then(() => onRefresh())
                    }
                    className="text-[#847066] hover:text-[#965B5D]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-[#5E4B42]">
                {msg.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
