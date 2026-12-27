import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useLockBodyScroll } from '../hooks/useLockBodyScroll';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  maxWidthClass?: string;
}

function useIsMobileViewport(): boolean {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 639px)').matches : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 639px)');
    const handleChange = () => setIsMobile(mq.matches);
    handleChange();
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  return isMobile;
}

export function Modal({
  isOpen,
  onClose,
  children,
  maxWidthClass = 'max-w-2xl',
}: ModalProps) {
  const isMobile = useIsMobileViewport();
  const lastChildrenRef = useRef<ReactNode>(children);

  if (isOpen && children) {
    lastChildrenRef.current = children;
  }

  useLockBodyScroll(isOpen);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (typeof document === 'undefined') return null;

  const content = isOpen ? children : lastChildrenRef.current;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          key="modal-root"
          role="dialog"
          aria-modal="true"
          onClick={onClose}
          className="fixed inset-0 z-[150] flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-hidden overscroll-none"
        >
          <motion.div
            key="modal-backdrop"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={onClose}
            className="bottom-sheet-backdrop absolute inset-0"
          />

          <motion.div
            key="modal-panel"
            initial={isMobile ? { y: '100%' } : { opacity: 0, scale: 0.96, y: 12 }}
            animate={isMobile ? { y: 0 } : { opacity: 1, scale: 1, y: 0 }}
            exit={isMobile ? { y: '100%' } : { opacity: 0, scale: 0.96, y: 12 }}
            transition={
              isMobile
                ? { duration: 0.32, ease: [0.22, 1, 0.36, 1] }
                : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
            }
            onClick={(e) => e.stopPropagation()}
            style={isMobile ? { paddingBottom: 'env(safe-area-inset-bottom)' } : undefined}
            className={`relative z-10 w-full ${maxWidthClass} max-h-[92dvh] sm:max-h-[90vh] flex flex-col rounded-t-[1.75rem] rounded-b-none sm:rounded-3xl overflow-hidden will-change-transform`}
          >
            {content}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
