"use client";

import { X } from "lucide-react";
import styles from "./modal.module.css";

export function Modal({
  title,
  open,
  onClose,
  children
}: {
  title: string;
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!open) {
    return null;
  }

  return (
    <div className={styles.backdrop} role="dialog" aria-modal="true" aria-label={title}>
      <div className={styles.modal}>
        <header>
          <h2>{title}</h2>
          <button onClick={onClose} aria-label="Close modal" title="Close modal">
            <X size={18} />
          </button>
        </header>
        {children}
      </div>
    </div>
  );
}
