import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Send, CheckCircle2, AlertCircle, Mail, ArrowUpRight } from 'lucide-react';
import { submitContactEnquiry } from '../lib/api';
import { validateEnquiryInput } from '../utils/platformLogic';
import { SeoHead } from '../components/SeoHead';

export function ContactPage() {
  const [searchParams] = useSearchParams();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [enquiryType, setEnquiryType] = useState('Project Collaboration');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    const prefilledSubject = searchParams.get('subject');
    if (prefilledSubject) {
      setSubject(prefilledSubject);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitError(null);

    const validation = validateEnquiryInput({
      name,
      email,
      subject,
      enquiryType,
      message,
    });

    if (!validation.valid) {
      setSubmitError(validation.error || 'Please verify your form fields.');
      return;
    }

    setSubmitting(true);
    try {
      await submitContactEnquiry({
        name,
        email,
        subject,
        enquiryType,
        message,
      });

      setSubmitSuccess(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err: any) {
      setSubmitError(err.message || 'An unexpected error occurred.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-10">
      <SeoHead
        title="Contact — LUNA DIGITAL LABS"
        description="Have an idea, collaboration opportunity, or project in mind? Connect with LUNA DIGITAL LABS."
        path="/contact"
      />

      {/* HERO */}
      <section className="rounded-xl border border-[#262626] bg-[#0A0A0A] lab-grid-bg p-6 sm:p-10 space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#101010] border border-[#262626] font-mono text-[11px] text-[#A1A1AA]">
          <span className="w-2 h-2 rounded-full bg-[#FF163D]" />
          <span>CONTACT STUDIO</span>
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#FFFFFF]">
          LET&apos;S BUILD SOMETHING <span className="text-[#FF163D]">MEANINGFUL.</span>
        </h1>
        <p className="text-sm sm:text-base text-[#A1A1AA] max-w-2xl leading-relaxed">
          Have an idea, collaboration opportunity, or project in mind? Let&apos;s connect and turn it into reality.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* CONTACT INFORMATION */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-6 rounded-xl bg-[#101010] border border-[#262626] space-y-5">
            <div className="font-mono text-xs text-[#FF163D] uppercase">DIRECT CHANNELS</div>

            <div className="space-y-4 text-sm">
              <div>
                <div className="font-mono text-[11px] text-[#A1A1AA] mb-1">Email</div>
                <a
                  href="mailto:abiramsureshbabu@gmail.com"
                  className="inline-flex items-center gap-2 text-[#FFFFFF] hover:text-[#FF163D] transition-colors break-all"
                >
                  <Mail className="w-4 h-4 text-[#FF163D] shrink-0" />
                  <span>abiramsureshbabu@gmail.com</span>
                </a>
              </div>

              <div>
                <div className="font-mono text-[11px] text-[#A1A1AA] mb-1">GitHub</div>
                <a
                  href="https://github.com/abiram795"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#FFFFFF] hover:text-[#FF163D] transition-colors"
                >
                  <span>github.com/abiram795</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>

              <div>
                <div className="font-mono text-[11px] text-[#A1A1AA] mb-1">LinkedIn</div>
                <a
                  href="https://www.linkedin.com/in/abiram-sureshbabu/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#FFFFFF] hover:text-[#FF163D] transition-colors"
                >
                  <span>linkedin.com/in/abiram-sureshbabu</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* CONTACT FORM */}
        <div className="lg:col-span-8 rounded-xl border border-[#262626] bg-[#0A0A0A] p-6 sm:p-8">
          {submitSuccess ? (
            <div className="p-8 rounded-xl bg-[#101010] border border-[#262626] text-center space-y-3">
              <CheckCircle2 className="w-9 h-9 text-[#FF163D] mx-auto" />
              <div className="font-display text-xl font-bold text-[#FFFFFF]">
                Enquiry Received
              </div>
              <p className="text-xs text-[#A1A1AA]">
                Thank you for reaching out. Your message has been saved to our studio inbox.
              </p>
              <button
                type="button"
                onClick={() => setSubmitSuccess(false)}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#242424] text-white hover:bg-[#FF163D] transition-colors"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {submitError && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-[#FF163D]/10 border border-[#FF163D]/40 text-xs text-[#FFFFFF]">
                  <AlertCircle className="w-4 h-4 text-[#FF163D] shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full px-4 py-3 text-sm rounded-lg bg-[#101010] border border-[#262626] text-[#FFFFFF] placeholder-[#A1A1AA] focus:outline-none focus:border-[#FF163D]"
                  required
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address"
                  className="w-full px-4 py-3 text-sm rounded-lg bg-[#101010] border border-[#262626] text-[#FFFFFF] placeholder-[#A1A1AA] focus:outline-none focus:border-[#FF163D]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Subject"
                  className="w-full px-4 py-3 text-sm rounded-lg bg-[#101010] border border-[#262626] text-[#FFFFFF] placeholder-[#A1A1AA] focus:outline-none focus:border-[#FF163D]"
                  required
                />
                <select
                  value={enquiryType}
                  onChange={(e) => setEnquiryType(e.target.value)}
                  className="w-full px-4 py-3 text-sm rounded-lg bg-[#101010] border border-[#262626] text-[#FFFFFF] focus:outline-none focus:border-[#FF163D]"
                >
                  <option value="Project Collaboration">Project Collaboration</option>
                  <option value="Software Development">Software Development</option>
                  <option value="AI Solutions">AI Solutions</option>
                  <option value="Technical Discussion">Technical Discussion</option>
                  <option value="General Enquiry">General Enquiry</option>
                </select>
              </div>

              <textarea
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Message"
                className="w-full px-4 py-3 text-sm rounded-lg bg-[#101010] border border-[#262626] text-[#FFFFFF] placeholder-[#A1A1AA] focus:outline-none focus:border-[#FF163D]"
                required
              />

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold text-white bg-[#FF163D] hover:bg-[#D90429] disabled:opacity-50 transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Submitting...' : 'Submit Message'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
