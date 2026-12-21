import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';

interface ContactFooterProps {
  prefillTopic: string;
}

export default function ContactFooter({ prefillTopic }: ContactFooterProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [projectType, setProjectType] = useState('Residential, commercial, or infrastructure');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (prefillTopic) {
      setProjectType(prefillTopic);
      setMessage((prev) =>
        prev
          ? prev
          : `I would like to learn more about ${prefillTopic} on CIVIL AI.`
      );
      setSubmitted(false);
    }
  }, [prefillTopic]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!trimmedMessage) {
      setError('Please share a brief note about your project.');
      return;
    }

    setError('');
    setSubmitted(true);
  };

  return (
    <>
      <section
        id="contact"
        className="no-print border-t border-white/10 bg-[#070B0E] py-20 lg:py-28"
      >
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12">
          <div className="grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium tracking-[0.22em] text-[#7DD3FC] uppercase">
                Start a Project
              </p>
              <h2 className="mt-3 font-serif text-[clamp(2.5rem,4.5vw,4rem)] leading-[1.02] font-normal text-[#F4F1EA]">
                What would you
                <br />
                <em className="italic text-[#D8E6EA]">like to build?</em>
              </h2>
              <p className="mt-6 max-w-sm text-sm leading-relaxed text-[#9BA7AF]">
                CIVIL AI is building a connected digital platform for civil
                engineering — uniting calculations, BOQ schedules, and project
                delivery workflows in one accessible workspace.
              </p>

              <div className="mt-10 border-t border-white/12 pt-6 text-sm text-[#CBD4DA]">
                <p className="text-xs text-[#8E9BA3]">Direct enquiries</p>
                <a
                  href="mailto:hello@civil-ai.pages.dev"
                  className="mt-1.5 inline-flex items-center gap-1.5 border-b border-white/25 pb-0.5 text-[#F4F1EA] transition-colors hover:border-[#7DD3FC]"
                >
                  hello@civil-ai.pages.dev
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#7DD3FC]" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              {submitted ? (
                <div className="border border-[#34D399]/35 bg-[#0C1816] p-8 sm:p-10">
                  <CheckCircle2 className="h-6 w-6 text-[#34D399]" />
                  <h3 className="mt-4 font-serif text-3xl font-normal text-[#F4F1EA]">
                    Enquiry recorded.
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-[#B9C8C3]">
                    Thank you, {name}. Your request regarding{' '}
                    <span className="text-[#F4F1EA]">{projectType}</span> has been
                    prepared. You can also send a direct note to{' '}
                    <a
                      href={`mailto:hello@civil-ai.pages.dev?subject=${encodeURIComponent(
                        `CIVIL AI Enquiry — ${projectType}`
                      )}&body=${encodeURIComponent(
                        `Name: ${name}\nEmail: ${email}\nProject: ${projectType}\n\n${message}`
                      )}`}
                      className="underline decoration-[#34D399]/60 underline-offset-4 hover:text-white"
                    >
                      hello@civil-ai.pages.dev
                    </a>
                    .
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setName('');
                      setEmail('');
                      setMessage('');
                    }}
                    className="mt-6 border border-white/25 px-5 py-2.5 text-xs font-medium text-[#F4F1EA] transition-colors hover:bg-white hover:text-[#0A0F12]"
                  >
                    Send another enquiry
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="grid gap-6 sm:grid-cols-2"
                >
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="mb-2 block text-xs font-medium text-[#9BA7AF]"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      required
                      className="w-full border-b border-white/25 bg-transparent py-3 text-sm text-[#F4F1EA] placeholder-[#66737B] outline-none transition-colors focus:border-[#7DD3FC]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="mb-2 block text-xs font-medium text-[#9BA7AF]"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      required
                      className="w-full border-b border-white/25 bg-transparent py-3 text-sm text-[#F4F1EA] placeholder-[#66737B] outline-none transition-colors focus:border-[#7DD3FC]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="contact-project"
                      className="mb-2 block text-xs font-medium text-[#9BA7AF]"
                    >
                      Project Type or Plan
                    </label>
                    <input
                      id="contact-project"
                      type="text"
                      value={projectType}
                      onChange={(e) => setProjectType(e.target.value)}
                      placeholder="Residential, commercial, infrastructure..."
                      className="w-full border-b border-white/25 bg-transparent py-3 text-sm text-[#F4F1EA] placeholder-[#66737B] outline-none transition-colors focus:border-[#7DD3FC]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="contact-message"
                      className="mb-2 block text-xs font-medium text-[#9BA7AF]"
                    >
                      Project Brief
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us about your drawings, estimates, or engineering support needs."
                      required
                      className="w-full resize-y border-b border-white/25 bg-transparent py-3 text-sm text-[#F4F1EA] placeholder-[#66737B] outline-none transition-colors focus:border-[#7DD3FC]"
                    />
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="text-xs text-amber-400 sm:col-span-2"
                    >
                      {error}
                    </p>
                  )}

                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 bg-[#F4F1EA] px-7 py-3.5 text-xs font-medium tracking-wide text-[#0A0F12] transition-colors hover:bg-white"
                    >
                      Send Project Enquiry
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <footer className="no-print border-t border-white/10 bg-[#05080A] py-8">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-6 text-xs text-[#8E9BA3] sm:flex-row sm:items-center sm:justify-between lg:px-12">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="font-serif text-base tracking-[0.14em] text-[#F4F1EA]">
              CIVIL AI
            </span>
            <span aria-hidden="true">·</span>
            <span>© 2026 CIVIL AI. All rights reserved.</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span>
              Created by <strong className="font-medium text-[#D5DCE0]">Sahil Habib</strong>
            </span>
            <span aria-hidden="true">·</span>
            <a
              href="https://civil-ai.pages.dev"
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-[#F4F1EA]"
            >
              civil-ai.pages.dev
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
