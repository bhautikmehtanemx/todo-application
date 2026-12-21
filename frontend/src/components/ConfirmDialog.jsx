import { useEffect, useId, useRef, useState } from "react";

/**
 * Reusable confirmation modal replacing native confirm()/alert().
 * Cancel is focused by default so an accidental Enter can't confirm a
 * destructive action. Closes on Escape or backdrop click (not while the
 * confirmed action is running).
 */
export default function ConfirmDialog({
    open,
    title,
    message,
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    onConfirm,
    onCancel,
    isConfirming = false,
}) {
    const [entered, setEntered] = useState(false);
    const cancelButtonRef = useRef(null);
    const titleId = useId();
    const messageId = useId();

    useEffect(() => {
        if (!open) return;

        const frame = requestAnimationFrame(() => setEntered(true));
        cancelButtonRef.current?.focus();

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        return () => {
            cancelAnimationFrame(frame);
            setEntered(false);
            document.body.style.overflow = previousOverflow;
        };
    }, [open]);

    useEffect(() => {
        if (!open) return;

        const handleKeyDown = (event) => {
            if (event.key === "Escape" && !isConfirming) {
                onCancel();
            }
        };
        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [open, isConfirming, onCancel]);

    if (!open) return null;

    return (
        <div
            className={`fixed inset-0 z-[110] flex items-end justify-center p-4 transition-opacity duration-200 sm:items-center ${
                entered ? "opacity-100" : "opacity-0"
            }`}
            role="presentation"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !isConfirming) {
                    onCancel();
                }
            }}
        >
            <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm" aria-hidden="true" />

            <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby={titleId}
                aria-describedby={messageId}
                className={`relative w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl shadow-slate-950/25 transition-all duration-200 ease-out ${
                    entered ? "scale-100 opacity-100" : "scale-95 opacity-0"
                }`}
            >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                    <svg
                        viewBox="0 0 24 24"
                        className="h-6 w-6"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        aria-hidden="true"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M19 7l-.87 12.14A2 2 0 0116.14 21H7.86a2 2 0 01-2-1.86L5 7m5 4v6m4-6v6M9 7V4a1 1 0 011-1h4a1 1 0 011 1v3M4 7h16"
                        />
                    </svg>
                </div>

                <h2 id={titleId} className="mt-4 text-lg font-semibold text-slate-900">
                    {title}
                </h2>
                <div id={messageId} className="mt-2 text-sm leading-6 text-slate-600">
                    {message}
                </div>

                <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <button
                        ref={cancelButtonRef}
                        type="button"
                        onClick={onCancel}
                        disabled={isConfirming}
                        className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isConfirming}
                        className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-600/20 transition hover:bg-rose-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isConfirming ? "Please wait..." : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
