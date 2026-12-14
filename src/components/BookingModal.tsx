'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Clock, User, Check, X, Copy, ArrowRight, ArrowLeft, Loader2, Video } from 'lucide-react';
import useMotionProfile from '@/components/motion/useMotionProfile';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

/** Generate next N weekdays starting from the day after tomorrow (24h buffer) */
function getWeekdays(count: number): Date[] {
  const days: Date[] = [];
  const cursor = new Date();
  cursor.setDate(cursor.getDate() + 2);
  while (days.length < count) {
    const dow = cursor.getDay();
    if (dow !== 0 && dow !== 6) {
      days.push(new Date(cursor));
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

/** Format date for display */
function formatDate(d: Date): string {
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

/** 30-min time slots 10:00 AM - 4:30 PM ET */
const TIME_SLOTS = [
  '10:00 AM', '10:30 AM',
  '11:00 AM', '11:30 AM',
  '12:00 PM', '12:30 PM',
  '1:00 PM',  '1:30 PM',
  '2:00 PM',  '2:30 PM',
  '3:00 PM',  '3:30 PM',
  '4:00 PM',  '4:30 PM',
];

const COMPANY_STAGES = [
  'Pre-seed / Idea stage',
  'Seed',
  'Series A',
  'Series B+',
  'Bootstrapped / Profitable',
  'Other',
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Step = 'date' | 'time' | 'details' | 'review' | 'success';
const STEP_ORDER: Step[] = ['date', 'time', 'details', 'review', 'success'];

/* ------------------------------------------------------------------ */
/*  Booking Modal                                                      */
/* ------------------------------------------------------------------ */

export function BookingModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const motionProfile = useMotionProfile();
  const dialogRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<Element | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  /* Form state */
  const [step, setStep] = useState<Step>('date');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [companyStage, setCompanyStage] = useState('');
  const [context, setContext] = useState('');
  const [emailError, setEmailError] = useState('');
  const [copied, setCopied] = useState(false);

  /* Calendar availability */
  const [availableSlots, setAvailableSlots] = useState<string[]>(TIME_SLOTS);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotsError, setSlotsError] = useState('');

  /* Booking */
  const [booking, setBooking] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [meetLink, setMeetLink] = useState<string | null>(null);

  const weekdays = useMemo(() => getWeekdays(10), []);

  /* Reset on close */
  const resetForm = useCallback(() => {
    setStep('date');
    setSelectedDate(null);
    setSelectedTime(null);
    setName('');
    setEmail('');
    setCompany('');
    setCompanyStage('');
    setContext('');
    setEmailError('');
    setCopied(false);
    setAvailableSlots(TIME_SLOTS);
    setLoadingSlots(false);
    setSlotsError('');
    setBooking(false);
    setBookingError('');
    setMeetLink(null);
  }, []);

  /* Save trigger + manage focus on open */
  useEffect(() => {
    if (!open || !mounted) return;
    triggerRef.current = document.activeElement;
    modalRef.current?.querySelector<HTMLElement>('button')?.focus();
    return () => {
      if (triggerRef.current instanceof HTMLElement) triggerRef.current.focus();
      triggerRef.current = null;
    };
  }, [open, mounted]);

  /* Mobile keyboards can shrink and pan the visual viewport without changing 100dvh. */
  useEffect(() => {
    const viewport = window.visualViewport;
    const dialog = dialogRef.current;
    if (!open || !viewport || !dialog) return;
    const fitDialog = (event?: Event) => {
      if (viewport.scale !== 1) return;
      dialog.style.setProperty('--booking-height', `${viewport.height}px`);
      dialog.style.setProperty('--booking-top', `${viewport.offsetTop}px`);
      if (event?.type === 'resize') {
        const field = dialog.querySelector('input:focus, textarea:focus, select:focus');
        field?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      }
    };
    fitDialog();
    viewport.addEventListener('resize', fitDialog);
    viewport.addEventListener('scroll', fitDialog);
    return () => {
      viewport.removeEventListener('resize', fitDialog);
      viewport.removeEventListener('scroll', fitDialog);
    };
  }, [open, mounted]);

  /* Escape to close */
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  /* Lock body scroll */
  useEffect(() => {
    if (!open) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = original;
    };
  }, [open]);

  /* Return focus + reset on close */
  useEffect(() => {
    if (!open) {
      if (triggerRef.current instanceof HTMLElement) {
        triggerRef.current.focus();
        triggerRef.current = null;
      }
      const timer = setTimeout(resetForm, 300);
      return () => clearTimeout(timer);
    }
  }, [open, resetForm]);

  /* Focus trap */
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key !== 'Tab' || !modalRef.current) return;
      const focusable = modalRef.current.querySelectorAll<HTMLElement>(
        'input, button, select, textarea, a, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    },
    []
  );

  /* Motion helpers */
  const dur = motionProfile.reduced ? 0 : 0.38;
  const stagger = motionProfile.reduced ? 0 : 0.06;
  const slideX = motionProfile.reduced ? 0 : 24;

  const stepTransition = (s: number) =>
    motionProfile.reduced
      ? { duration: 0 }
      : { duration: dur, delay: s * stagger, ease: EASE_OUT_EXPO };

  /* Navigation */
  const stepIndex = STEP_ORDER.indexOf(step);

  const goNext = () => {
    const next = STEP_ORDER[stepIndex + 1];
    if (next) setStep(next);
  };
  const goBack = () => {
    const prev = STEP_ORDER[stepIndex - 1];
    if (prev) setStep(prev);
  };

  /* Fetch calendar availability for a date */
  const fetchAvailability = useCallback(async (date: Date) => {
    setLoadingSlots(true);
    setSlotsError('');
    const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    try {
      const res = await fetch(`/api/calendar/availability?date=${dateStr}`);
      const data = await res.json();
      if (data.slots && data.slots.length > 0) {
        setAvailableSlots(data.slots);
      } else {
        setAvailableSlots([]);
        setSlotsError('No available slots on this date.');
      }
    } catch {
      // Fallback to all slots if API fails
      setAvailableSlots(TIME_SLOTS);
    } finally {
      setLoadingSlots(false);
    }
  }, []);

  /* Handle date selection: fetch availability then advance */
  const handleDateSelect = useCallback(async (date: Date) => {
    setSelectedDate(date);
    setSelectedTime(null);
    setStep('time');
    fetchAvailability(date);
  }, [fetchAvailability]);

  /* Validate details step */
  const validateDetails = (): boolean => {
    if (!name.trim()) {
      modalRef.current?.querySelector<HTMLInputElement>('input[autocomplete="name"]')?.focus();
      return false;
    }
    if (!email.trim() || !EMAIL_REGEX.test(email)) {
      setEmailError('Please enter a valid email address');
      modalRef.current?.querySelector<HTMLInputElement>('input[type="email"]')?.focus();
      return false;
    }
    setEmailError('');
    return true;
  };

  /* Submit booking via API */
  const handleConfirm = async () => {
    if (!selectedDate || !selectedTime) return;

    setBooking(true);
    setBookingError('');

    const dateStr = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`;

    try {
      const res = await fetch('/api/calendar/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: dateStr,
          time: selectedTime,
          name: name.trim(),
          email: email.trim(),
          company: company.trim() || undefined,
          companyStage: companyStage || undefined,
          context: context.trim() || undefined,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setMeetLink(data.meetLink ?? null);
        setStep('success');
      } else {
        setBookingError(data.error || 'Something went wrong. Please try again.');
      }
    } catch {
      setBookingError('Network error. Please try again or email mina@olunix.com directly.');
    } finally {
      setBooking(false);
    }
  };

  /* Copy email fallback */
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText('mina@olunix.com');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* fallback: do nothing */
    }
  };

  /* Progress bars */
  const progressSteps = 4; // date, time, details, review (success not counted)
  const activeProgress = Math.min(stepIndex, progressSteps - 1);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          ref={dialogRef}
          className="mm-booking-dialog fixed inset-0 z-[200] flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={motionProfile.reduced ? { duration: 0 } : { duration: 0.26, ease: EASE_OUT_EXPO }}
          role="dialog"
          aria-modal="true"
          aria-label="Book a call"
          onKeyDown={handleKeyDown}
        >
          {/* Backdrop */}
          <motion.div
            className="mm-booking-backdrop absolute inset-0 backdrop-blur-sm"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={motionProfile.reduced ? { duration: 0 } : { duration: 0.3 }}
          />

          {/* Modal card — full-screen on mobile, centered card on desktop */}
          <motion.div
            ref={modalRef}
            className="mm-booking-card relative flex w-full flex-col border-[var(--stroke-soft)] sm:max-w-lg sm:border"
            initial={{ opacity: 0, y: motionProfile.reduced ? 0 : 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: motionProfile.reduced ? 0 : 40 }}
            transition={
              motionProfile.reduced
                ? { duration: 0 }
                : { duration: 0.4, ease: EASE_OUT_EXPO }
            }
          >
            {/* Top edge (desktop only) */}
            <div
              className="absolute left-0 right-0 top-0 hidden h-px sm:block"
              style={{
                background:
                  'var(--mm-rule)',
              }}
            />

            <div className="mm-booking-toolbar">
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="absolute flex items-center justify-center rounded-full text-[var(--text-dim)] transition-colors hover:text-[var(--text-primary)]"
              >
                <X size={18} />
              </button>
              {step !== 'success' && (
                <div className="flex gap-1.5">
                  {Array.from({ length: progressSteps }).map((_, i) => (
                    <div
                      key={i}
                      className="h-1 flex-1 rounded-full transition-colors duration-300"
                      style={{
                        background: i <= activeProgress
                          ? 'var(--mm-blue)'
                          : 'var(--mm-rule)',
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
            <div
              ref={scrollRef}
              className="mm-booking-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain"
            >
              <AnimatePresence
                mode="wait"
                initial={false}
                onExitComplete={() => { if (scrollRef.current) scrollRef.current.scrollTop = 0; }}
              >
                {/* ---- Step: Pick a date ---- */}
                {step === 'date' && (
                  <motion.div
                    key="date"
                    initial={{ opacity: 0, x: slideX }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -slideX }}
                    transition={motionProfile.reduced ? { duration: 0 } : { duration: 0.32, ease: EASE_OUT_EXPO }}
                  >
                    <motion.div
                      className="mb-2 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--mm-rule)] bg-[var(--mm-sky)]"
                      initial={{ opacity: 0, y: motionProfile.reduced ? 0 : 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={stepTransition(0)}
                    >
                      <Calendar size={16} className="text-[var(--mm-blue)]" />
                    </motion.div>

                    <motion.h3
                      className="mb-2 mt-5 text-[clamp(1.6rem,5vw,2rem)] leading-[1.1] text-[var(--text-primary)]"
                      style={{ fontFamily: "var(--mm-display)" }}
                      initial={{ opacity: 0, y: motionProfile.reduced ? 0 : 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={stepTransition(1)}
                    >
                      Pick a date
                    </motion.h3>

                    <motion.p
                      className="mb-6 text-sm text-[var(--text-muted)]"
                      initial={{ opacity: 0, y: motionProfile.reduced ? 0 : 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={stepTransition(2)}
                    >
                      Select a weekday that works for you.
                    </motion.p>

                    <motion.div
                      className="mm-booking-dates grid grid-cols-3 gap-2"
                      initial={{ opacity: 0, y: motionProfile.reduced ? 0 : 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={stepTransition(3)}
                    >
                      {weekdays.map((d) => {
                        const isSelected = selectedDate?.toDateString() === d.toDateString();
                        return (
                          <button
                            key={d.toISOString()}
                            type="button"
                            onClick={() => handleDateSelect(d)}
                            className={`rounded-lg border px-3 py-2.5 text-left text-sm transition-all ${
                              isSelected
                                ? 'border-[var(--mm-blue)] bg-[var(--mm-blue)] text-[var(--mm-paper)]'
                                : 'border-[var(--stroke-soft)] bg-[var(--mm-paper)] text-[var(--text-primary)] hover:border-[var(--mm-blue)] hover:bg-[var(--mm-sky)]'
                            }`}
                          >
                            {formatDate(d)}
                          </button>
                        );
                      })}
                    </motion.div>
                  </motion.div>
                )}

                {/* ---- Step: Pick a time ---- */}
                {step === 'time' && (
                  <motion.div
                    key="time"
                    initial={{ opacity: 0, x: slideX }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -slideX }}
                    transition={motionProfile.reduced ? { duration: 0 } : { duration: 0.32, ease: EASE_OUT_EXPO }}
                  >
                    <motion.div
                      className="mb-2 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--mm-rule)] bg-[var(--mm-sky)]"
                      initial={{ opacity: 0, y: motionProfile.reduced ? 0 : 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={stepTransition(0)}
                    >
                      <Clock size={16} className="text-[var(--mm-blue)]" />
                    </motion.div>

                    <motion.h3
                      className="mb-2 mt-5 text-[clamp(1.6rem,5vw,2rem)] leading-[1.1] text-[var(--text-primary)]"
                      style={{ fontFamily: "var(--mm-display)" }}
                      initial={{ opacity: 0, y: motionProfile.reduced ? 0 : 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={stepTransition(1)}
                    >
                      Pick a time
                    </motion.h3>

                    <motion.p
                      className="mb-6 text-sm text-[var(--text-muted)]"
                      initial={{ opacity: 0, y: motionProfile.reduced ? 0 : 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={stepTransition(2)}
                    >
                      {selectedDate ? formatDate(selectedDate) : ''} &middot; 30-minute slots, Eastern Time
                    </motion.p>

                    <motion.div
                      initial={{ opacity: 0, y: motionProfile.reduced ? 0 : 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={stepTransition(3)}
                    >
                      {loadingSlots ? (
                        <div className="flex items-center justify-center py-12">
                          <Loader2 size={20} className="animate-spin text-[var(--text-dim)]" />
                          <span className="ml-2 text-sm text-[var(--text-dim)]">Checking availability&hellip;</span>
                        </div>
                      ) : availableSlots.length === 0 ? (
                        <div className="py-8 text-center">
                          <p className="text-sm text-[var(--text-muted)]">
                            {slotsError || 'No available slots on this date.'}
                          </p>
                          <button
                            type="button"
                            onClick={goBack}
                            className="mt-4 inline-flex items-center gap-1.5 text-xs text-[var(--text-dim)] transition-colors hover:text-[var(--text-primary)]"
                          >
                            <ArrowLeft size={12} /> Pick a different date
                          </button>
                        </div>
                      ) : (
                        <div className="mm-booking-times grid grid-cols-3 gap-2">
                          {availableSlots.map((slot) => {
                            const isSelected = selectedTime === slot;
                            return (
                              <button
                                key={slot}
                                type="button"
                                onClick={() => { setSelectedTime(slot); goNext(); }}
                                className={`rounded-lg border px-3 py-2.5 text-center text-sm transition-all ${
                                  isSelected
                                    ? 'border-[var(--mm-blue)] bg-[var(--mm-blue)] text-[var(--mm-paper)]'
                                    : 'border-[var(--stroke-soft)] bg-[var(--mm-paper)] text-[var(--text-primary)] hover:border-[var(--mm-blue)] hover:bg-[var(--mm-sky)]'
                                }`}
                              >
                                {slot}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </motion.div>

                    {!loadingSlots && availableSlots.length > 0 && (
                      <button
                        type="button"
                        onClick={goBack}
                        className="mt-5 inline-flex items-center gap-1.5 text-xs text-[var(--text-dim)] transition-colors hover:text-[var(--text-primary)]"
                      >
                        <ArrowLeft size={12} /> Back
                      </button>
                    )}
                  </motion.div>
                )}

                {/* ---- Step: Your details ---- */}
                {step === 'details' && (
                  <motion.div
                    key="details"
                    initial={{ opacity: 0, x: slideX }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -slideX }}
                    transition={motionProfile.reduced ? { duration: 0 } : { duration: 0.32, ease: EASE_OUT_EXPO }}
                  >
                    <motion.div
                      className="mb-2 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--mm-rule)] bg-[var(--mm-sky)]"
                      initial={{ opacity: 0, y: motionProfile.reduced ? 0 : 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={stepTransition(0)}
                    >
                      <User size={16} className="text-[var(--mm-blue)]" />
                    </motion.div>

                    <motion.h3
                      className="mb-2 mt-5 text-[clamp(1.6rem,5vw,2rem)] leading-[1.1] text-[var(--text-primary)]"
                      style={{ fontFamily: "var(--mm-display)" }}
                      initial={{ opacity: 0, y: motionProfile.reduced ? 0 : 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={stepTransition(1)}
                    >
                      Your details
                    </motion.h3>

                    <motion.p
                      className="mb-6 text-sm text-[var(--text-muted)]"
                      initial={{ opacity: 0, y: motionProfile.reduced ? 0 : 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={stepTransition(2)}
                    >
                      So I can come prepared.
                    </motion.p>

                    <motion.div
                      className="mm-booking-fields grid gap-3"
                      initial={{ opacity: 0, y: motionProfile.reduced ? 0 : 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={stepTransition(3)}
                    >
                      <input
                        type="text"
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name *"
                        required
                        aria-label="Your name"
                        className="w-full rounded-lg border border-[var(--stroke-soft)] bg-[var(--mm-paper)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-dim)] transition-colors focus:border-[var(--mm-blue)]"
                      />
                      <div>
                        <input
                          type="email"
                          autoComplete="email"
                          aria-invalid={!!emailError}
                          value={email}
                          onChange={(e) => { setEmail(e.target.value); setEmailError(''); }}
                          placeholder="Email address *"
                          required
                          aria-label="Email address"
                          className="w-full rounded-lg border border-[var(--stroke-soft)] bg-[var(--mm-paper)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-dim)] transition-colors focus:border-[var(--mm-blue)]"
                        />
                        {emailError && (
                          <p role="alert" className="mt-1.5 text-xs text-red-700">{emailError}</p>
                        )}
                      </div>
                      <input
                        type="text"
                        autoComplete="organization"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Company name"
                        aria-label="Company name"
                        className="w-full rounded-lg border border-[var(--stroke-soft)] bg-[var(--mm-paper)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-dim)] transition-colors focus:border-[var(--mm-blue)]"
                      />
                      <select
                        value={companyStage}
                        onChange={(e) => setCompanyStage(e.target.value)}
                        aria-label="Company stage"
                        className="booking-select w-full rounded-lg border border-[var(--stroke-soft)] bg-[var(--mm-paper)] px-4 py-3 text-sm text-[var(--text-primary)] transition-colors focus:border-[var(--mm-blue)]"
                      >
                        <option value="">Company stage (optional)</option>
                        {COMPANY_STAGES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      <textarea
                        value={context}
                        onChange={(e) => setContext(e.target.value)}
                        placeholder="Brief context — what are you working on?"
                        maxLength={500}
                        rows={3}
                        aria-label="Brief context"
                        className="w-full resize-none rounded-lg border border-[var(--stroke-soft)] bg-[var(--mm-paper)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-dim)] transition-colors focus:border-[var(--mm-blue)]"
                      />
                    </motion.div>

                    <div className="mt-5 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={goBack}
                        className="inline-flex items-center gap-1.5 text-xs text-[var(--text-dim)] transition-colors hover:text-[var(--text-primary)]"
                      >
                        <ArrowLeft size={12} /> Back
                      </button>
                      <button
                        type="button"
                        onClick={() => { if (validateDetails()) goNext(); }}
                        className="inline-flex items-center gap-2 rounded-lg border border-[var(--mm-blue)] bg-[var(--mm-blue)] px-5 py-3 text-sm tracking-[0.04em] text-[var(--mm-paper)] transition-all hover:border-[var(--mm-blue-deep)] hover:bg-[var(--mm-blue-deep)]"
                      >
                        Continue <ArrowRight size={14} />
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* ---- Step: Review & confirm ---- */}
                {step === 'review' && (
                  <motion.div
                    key="review"
                    initial={{ opacity: 0, x: slideX }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -slideX }}
                    transition={motionProfile.reduced ? { duration: 0 } : { duration: 0.32, ease: EASE_OUT_EXPO }}
                  >
                    <motion.div
                      className="mb-2 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--mm-rule)] bg-[var(--mm-sky)]"
                      initial={{ opacity: 0, y: motionProfile.reduced ? 0 : 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={stepTransition(0)}
                    >
                      <Check size={16} className="text-[var(--mm-blue)]" />
                    </motion.div>

                    <motion.h3
                      className="mb-2 mt-5 text-[clamp(1.6rem,5vw,2rem)] leading-[1.1] text-[var(--text-primary)]"
                      style={{ fontFamily: "var(--mm-display)" }}
                      initial={{ opacity: 0, y: motionProfile.reduced ? 0 : 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={stepTransition(1)}
                    >
                      Review &amp; confirm
                    </motion.h3>

                    <motion.div
                      className="mm-booking-review mb-6 mt-5 space-y-2.5 rounded-xl border border-[var(--stroke-soft)] bg-[var(--mm-paper)] p-5"
                      initial={{ opacity: 0, y: motionProfile.reduced ? 0 : 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={stepTransition(2)}
                    >
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-[var(--text-dim)]">Date</span>
                        <span className="text-[var(--text-primary)]">{selectedDate ? formatDate(selectedDate) : ''}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-[var(--text-dim)]">Time</span>
                        <span className="text-[var(--text-primary)]">{selectedTime} ET</span>
                      </div>
                      <div className="h-px bg-[var(--stroke-soft)]" />
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-[var(--text-dim)]">Name</span>
                        <span className="text-[var(--text-primary)]">{name}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-[var(--text-dim)]">Email</span>
                        <span className="text-[var(--text-primary)]">{email}</span>
                      </div>
                      {company && (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-[var(--text-dim)]">Company</span>
                          <span className="text-[var(--text-primary)]">{company}</span>
                        </div>
                      )}
                      {companyStage && (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-[var(--text-dim)]">Stage</span>
                          <span className="text-[var(--text-primary)]">{companyStage}</span>
                        </div>
                      )}
                      {context && (
                        <>
                          <div className="h-px bg-[var(--stroke-soft)]" />
                          <p className="text-sm leading-relaxed text-[var(--text-muted)]">{context}</p>
                        </>
                      )}
                    </motion.div>

                    {bookingError && (
                      <motion.p
                        className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        {bookingError}
                      </motion.p>
                    )}

                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={goBack}
                        disabled={booking}
                        className="inline-flex items-center gap-1.5 text-xs text-[var(--text-dim)] transition-colors hover:text-[var(--text-primary)] disabled:opacity-50"
                      >
                        <ArrowLeft size={12} /> Back
                      </button>
                      <button
                        type="button"
                        onClick={handleConfirm}
                        disabled={booking}
                        className="inline-flex items-center gap-2 rounded-lg border border-[var(--mm-blue)] bg-[var(--mm-blue)] px-5 py-3 text-sm tracking-[0.04em] text-[var(--mm-paper)] transition-all hover:border-[var(--mm-blue-deep)] hover:bg-[var(--mm-blue-deep)] disabled:opacity-50"
                      >
                        {booking ? (
                          <>
                            Booking&hellip; <Loader2 size={14} className="animate-spin" />
                          </>
                        ) : (
                          <>
                            Confirm booking <ArrowRight size={14} />
                          </>
                        )}
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* ---- Step: Success ---- */}
                {step === 'success' && (
                  <motion.div
                    key="success"
                    className="flex flex-col items-center py-6 text-center"
                    aria-live="polite"
                    initial={{ opacity: 0, y: motionProfile.reduced ? 0 : 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={motionProfile.reduced ? { duration: 0 } : { duration: 0.32, ease: EASE_OUT_EXPO }}
                  >
                    <motion.div
                      className="mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-[var(--mm-rule)] bg-[var(--mm-sky)]"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={
                        motionProfile.reduced
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 400, damping: 22, delay: 0.1 }
                      }
                    >
                      <Check size={22} className="text-[var(--mm-blue)]" />
                    </motion.div>
                    <h3
                      className="mb-2 text-2xl text-[var(--text-primary)]"
                      style={{ fontFamily: "var(--mm-display)" }}
                    >
                      Meeting booked!
                    </h3>
                    <p className="text-sm text-[var(--text-muted)]">
                      A calendar invite has been sent to {email}.
                    </p>

                    {/* Booked date/time */}
                    <div className="mt-4 rounded-lg border border-[var(--stroke-soft)] bg-[var(--mm-paper)] px-5 py-3 text-sm">
                      <span className="text-[var(--text-muted)]">
                        {selectedDate ? formatDate(selectedDate) : ''} &middot; {selectedTime} ET
                      </span>
                    </div>

                    {/* Google Meet link */}
                    {meetLink && (
                      <a
                        href={meetLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[var(--mm-blue)] bg-[var(--mm-blue)] px-5 py-3 text-sm tracking-[0.04em] text-[var(--mm-paper)] transition-all hover:border-[var(--mm-blue-deep)] hover:bg-[var(--mm-blue-deep)]"
                      >
                        <Video size={14} /> Join Google Meet
                      </a>
                    )}

                    {/* Email fallback */}
                    <div className="mt-5 flex items-center gap-2 rounded-lg border border-[var(--stroke-soft)] bg-[var(--mm-paper)] px-4 py-2.5">
                      <span className="text-sm text-[var(--text-muted)]">mina@olunix.com</span>
                      <button
                        type="button"
                        onClick={copyEmail}
                        aria-label="Copy email address"
                        className="flex h-7 w-7 items-center justify-center rounded-md text-[var(--text-dim)] transition-colors hover:text-[var(--text-primary)]"
                      >
                        {copied ? <Check size={13} /> : <Copy size={13} />}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={onClose}
                      className="mt-7 text-xs tracking-[0.08em] text-[var(--text-dim)] transition-colors hover:text-[var(--text-primary)]"
                    >
                      Close
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
