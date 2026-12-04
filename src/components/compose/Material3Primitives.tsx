import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, X } from 'lucide-react';

/**
 * Official RT 03 / RW 05 Harapan Mulya Crest (Custom Vector SVG)
 */
export function LokawargaCrest({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="12" fill="#0B3568" />
      <path
        d="M20 7.5L9.5 16.2V30.5C9.5 31.3284 10.1716 32 11 32H16.5V23.5C16.5 22.6716 17.1716 22 18 22H22C22.8284 22 23.5 22.6716 23.5 23.5V32H29C29.8284 32 30.5 31.3284 30.5 30.5V16.2L20 7.5Z"
        stroke="#D8E7FA"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="20" cy="15.5" r="2.2" fill="#F6B737" />
    </svg>
  );
}

/**
 * Jetpack Compose Material 3 Surface Card
 */
export function ComposeSurfaceCard({
  children,
  className = '',
  tone = 'container',
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  tone?: 'container' | 'low' | 'high' | 'primary';
  onClick?: () => void;
}) {
  const toneClasses = {
    container:
      'bg-white dark:bg-[#101B2B] border border-[#DCE5F2] dark:border-[#1E314A] text-[#0E1B2E] dark:text-[#ECF2FA]',
    low:
      'bg-[#EEF3FA] dark:bg-[#132033] border border-transparent text-[#0E1B2E] dark:text-[#ECF2FA]',
    high:
      'bg-[#E4ECF7] dark:bg-[#19283E] border border-transparent text-[#0E1B2E] dark:text-[#ECF2FA]',
    primary:
      'bg-gradient-to-br from-[#07264D] via-[#0B3568] to-[#0E4380] border border-[#174E8E] text-white',
  }[tone];

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`w-full text-left rounded-[22px] compose-pressable focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3568] dark:focus-visible:ring-[#6FA9F2] ${toneClasses} ${className}`}
      >
        {children}
      </button>
    );
  }

  return (
    <div className={`rounded-[22px] ${toneClasses} ${className}`}>
      {children}
    </div>
  );
}

/**
 * Jetpack Compose Material 3 SingleChoiceSegmentedButtonRow
 */
export function ComposeSegmentedRow<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (val: T) => void;
}) {
  return (
    <div
      role="tablist"
      className="inline-flex w-full sm:w-auto rounded-full border border-[#CBD5E1] dark:border-[#243954] bg-[#EEF3FA] dark:bg-[#101B2B] p-1"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={`flex-1 sm:flex-initial min-h-[40px] px-4 py-1.5 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors compose-pressable focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3568] dark:focus-visible:ring-[#6FA9F2] ${
              active
                ? 'bg-[#0B3568] dark:bg-[#1E56A0] text-white shadow-xs'
                : 'text-[#475569] dark:text-[#9CB0C9] hover:text-[#0E1B2E] dark:hover:text-white'
            }`}
          >
            {active && <Check className="w-4 h-4 shrink-0" strokeWidth={2.4} />}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * Jetpack Compose Material 3 FilterChip Row
 */
export function ComposeFilterChipRow<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (val: T) => void;
}) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`min-h-[36px] px-3.5 py-1.5 rounded-[10px] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors compose-pressable focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3568] dark:focus-visible:ring-[#6FA9F2] ${
              active
                ? 'bg-[#0B3568] dark:bg-[#1E56A0] text-white border border-transparent'
                : 'bg-white dark:bg-[#101B2B] text-[#475569] dark:text-[#9CB0C9] border border-[#CBD5E1] dark:border-[#243954] hover:bg-[#EEF3FA] dark:hover:bg-[#162438]'
            }`}
          >
            {active && <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2.5} />}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * Jetpack Compose Material 3 ModalBottomSheet (Bottom sheet on mobile, centered Material Dialog on md+)
 */
export function ComposeModalBottomSheet({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-6 no-print"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full md:max-w-xl max-h-[90dvh] flex flex-col rounded-t-[28px] md:rounded-[28px] bg-white dark:bg-[#101B2B] border border-[#DCE5F2] dark:border-[#1E314A] shadow-2xl overflow-hidden"
          >
            {/* Mobile Drag Handle */}
            <div className="md:hidden pt-3 pb-1 flex justify-center shrink-0">
              <span className="w-10 h-1.5 rounded-full bg-[#CBD5E1] dark:bg-[#2A3F5B]" />
            </div>

            {/* Header */}
            <div className="flex items-start justify-between gap-3 px-5 pt-3 md:pt-5 pb-3 border-b border-[#E4EBF4] dark:border-[#1E314A] shrink-0">
              <div className="min-w-0">
                <h2 className="text-lg font-extrabold text-[#0E1B2E] dark:text-[#ECF2FA] leading-snug truncate">
                  {title}
                </h2>
                {subtitle && (
                  <p className="text-xs text-[#5B6E87] dark:text-[#9CB0C9] mt-0.5 truncate">
                    {subtitle}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup panel"
                className="min-w-[40px] min-h-[40px] -mr-1.5 rounded-full flex items-center justify-center text-[#5B6E87] dark:text-[#9CB0C9] hover:bg-[#EEF3FA] dark:hover:bg-[#19283E] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {children}
            </div>

            {/* Sticky Bottom Footer */}
            {footer && (
              <div className="px-5 py-3.5 pb-safe border-t border-[#E4EBF4] dark:border-[#1E314A] bg-[#F8FAFC] dark:bg-[#0D1624] shrink-0">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/**
 * Jetpack Compose Material 3 Snackbar
 */
export function ComposeSnackbar({
  message,
  actionLabel,
  onAction,
  onDismiss,
}: {
  message: string | null;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss: () => void;
}) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.16 }}
          className="fixed bottom-20 md:bottom-6 left-4 right-4 md:left-auto md:right-6 md:min-w-[320px] md:max-w-md z-[60] no-print"
        >
          <div className="rounded-[16px] bg-[#07264D] dark:bg-[#E7EEF8] text-white dark:text-[#07264D] px-4 py-3 shadow-xl flex items-center justify-between gap-3 border border-white/10">
            <span className="text-sm font-semibold leading-snug">{message}</span>
            <div className="flex items-center gap-2 shrink-0">
              {actionLabel && onAction && (
                <button
                  type="button"
                  onClick={onAction}
                  className="text-xs font-extrabold text-[#F6B737] dark:text-[#0B3568] px-2 py-1 rounded hover:opacity-80 whitespace-nowrap"
                >
                  {actionLabel}
                </button>
              )}
              <button
                type="button"
                onClick={onDismiss}
                aria-label="Tutup notifikasi"
                className="p-1 rounded hover:opacity-75"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
