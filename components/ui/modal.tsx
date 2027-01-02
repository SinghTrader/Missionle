"use client";

import { type ReactNode, useEffect, useId, useRef } from "react";
import { Icon } from "./icon";

interface ModalProps { title: string; open: boolean; onClose: () => void; children: ReactNode }

/** A dialog that closes with Escape, its button or a click next to it. */
export function Modal({ title, open, onClose, children }: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const top = useRef<HTMLHeadingElement>(null);
  const heading = useId();

  useEffect(() => {
    const element = dialog.current;
    if (open && !element?.open) {
      element?.showModal();
      // The browser would pick the close button, and draw a ring around it.
      top.current?.focus({ preventScroll: true });
    } else if (!open) element?.close();
  }, [open]);

  return (
    <dialog
      className="modal"
      ref={dialog}
      aria-labelledby={heading}
      // Not when it was closed from here, or opening one dialog from another would close both.
      onClose={() => { if (open) onClose(); }}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="modal__body">
        <div className="modal__top">
          <h2 id={heading} ref={top} tabIndex={-1}>{title}</h2>
          <button className="square" type="button" aria-label="Close" onClick={onClose}><Icon name="close" /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
