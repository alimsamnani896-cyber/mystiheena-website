import { ArrowUpRight, CheckCircle2, MapPin, MessageCircle } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { api } from '../lib/api';
import type { ServiceItem } from '../types';

interface ContactPageProps {
  services: ServiceItem[];
}

export function ContactPage({ services }: ContactPageProps) {
  const [fullName, setFullName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [interestedService, setInterestedService] = useState(
    services[0]?.name || 'General Inquiry'
  );
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      const res = await api.submitInquiry({
        full_name: fullName.trim(),
        contact_info: contactInfo.trim(),
        interested_service: interestedService,
        message: message.trim(),
      });
      setSuccessMsg(res.message);
      setFullName('');
      setContactInfo('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send inquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-transparent py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-[#C9A45C]/15 pb-10">
          <p className="text-xs font-medium tracking-[0.22em] text-[#C9A45C] uppercase">
            Direct Consultation &amp; Inquiries
          </p>
          <h1 className="mt-4 font-serif text-4xl font-medium text-[#F5EBDD] sm:text-5xl lg:text-6xl">
            Get in Touch
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#B9A9A0]">
            Reach out directly via WhatsApp for quick consultation questions, or send a private
            message below.
          </p>
        </div>

        <div className="mt-14 grid gap-12 lg:grid-cols-12">
          {/* Contact Details */}
          <div className="space-y-8 lg:col-span-5">
            <div className="rounded-sm border border-[#C9A45C]/20 bg-[#1B0B10]/92 p-8">
              <h2 className="font-serif text-2xl font-medium text-[#F5EBDD]">
                Direct Channels
              </h2>

              <dl className="mt-6 space-y-6 text-sm">
                <div>
                  <dt className="text-xs tracking-[0.14em] text-[#C9A45C] uppercase">WhatsApp</dt>
                  <dd className="mt-1.5 text-lg text-[#F5EBDD] tabular-nums">+91 98111 21756</dd>
                </div>

                <div>
                  <dt className="text-xs tracking-[0.14em] text-[#C9A45C] uppercase">Location</dt>
                  <dd className="mt-1.5 flex items-center gap-2 text-base text-[#F5EBDD]">
                    <MapPin className="h-4 w-4 text-[#C9A45C]" />
                    <span>Delhi, India</span>
                  </dd>
                </div>

                <div>
                  <dt className="text-xs tracking-[0.14em] text-[#C9A45C] uppercase">Instagram</dt>
                  <dd className="mt-1.5">
                    <a
                      href="https://www.instagram.com/mystiheena/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-wrap items-center gap-1.5 break-all text-base text-[#E6C98A] transition-colors hover:text-[#F5EBDD]"
                    >
                      <span>https://www.instagram.com/mystiheena/</span>
                      <ArrowUpRight className="h-4 w-4 shrink-0" />
                    </a>
                  </dd>
                </div>
              </dl>

              <div className="mt-8">
                <a
                  href="https://wa.me/919811121756"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2.5 rounded-sm bg-[#C9A45C] px-6 py-3 text-sm font-medium tracking-[0.06em] text-[#100909] transition-colors hover:bg-[#E6C98A]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Message on WhatsApp
                </a>
              </div>
            </div>
          </div>

          {/* Inquiry Form */}
          <div className="lg:col-span-7">
            <div className="rounded-sm border border-[#C9A45C]/18 bg-[#1B0B10]/92 p-8 sm:p-10">
              <h2 className="font-serif text-2xl font-medium text-[#F5EBDD]">
                Send an Inquiry
              </h2>
              <p className="mt-2 text-sm text-[#B9A9A0]">
                Questions about tarot readings, personalised rituals, or availability? Leave a
                message below.
              </p>

              {successMsg && (
                <div className="mt-6 flex items-start gap-3 border border-[#C9A45C]/40 bg-[#2A0B17]/70 p-4 text-sm text-[#F5EBDD] rounded-sm">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#C9A45C]" />
                  <p>{successMsg}</p>
                </div>
              )}

              {error && (
                <div className="mt-6 border border-red-400/40 bg-red-950/40 p-4 text-sm text-red-200 rounded-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium tracking-wide text-[#E6C98A]"
                    >
                      Full Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      maxLength={120}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="mt-2 w-full min-h-[44px] min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3.5 py-2.5 text-base sm:text-sm text-[#F5EBDD] placeholder:text-[#B9A9A0]/50 focus:border-[#C9A45C] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-info"
                      className="block text-xs font-medium tracking-wide text-[#E6C98A]"
                    >
                      WhatsApp Number or Email *
                    </label>
                    <input
                      id="contact-info"
                      type="text"
                      required
                      maxLength={160}
                      value={contactInfo}
                      onChange={(e) => setContactInfo(e.target.value)}
                      placeholder="+91 ... or email@example.com"
                      className="mt-2 w-full min-h-[44px] min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3.5 py-2.5 text-base sm:text-sm text-[#F5EBDD] placeholder:text-[#B9A9A0]/50 focus:border-[#C9A45C] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-service"
                    className="block text-xs font-medium tracking-wide text-[#E6C98A]"
                  >
                    Interested Service
                  </label>
                  <select
                    id="contact-service"
                    value={interestedService}
                    onChange={(e) => setInterestedService(e.target.value)}
                    className="mt-2 w-full min-h-[44px] min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3.5 py-2.5 text-base sm:text-sm text-[#F5EBDD] focus:border-[#C9A45C] focus:outline-none"
                  >
                    <option value="General Inquiry">General Inquiry</option>
                    {services.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium tracking-wide text-[#E6C98A]"
                  >
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={5}
                    maxLength={2000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share how Mystiheena can assist you..."
                    className="mt-2 w-full min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3.5 py-2.5 text-base sm:text-sm text-[#F5EBDD] placeholder:text-[#B9A9A0]/50 focus:border-[#C9A45C] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[44px] w-full sm:w-auto rounded-sm bg-[#C9A45C] px-8 py-3 text-sm font-medium tracking-[0.06em] text-[#100909] transition-colors hover:bg-[#E6C98A] disabled:opacity-60"
                >
                  {submitting ? 'Sending...' : 'Send Inquiry'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
