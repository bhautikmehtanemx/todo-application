import { useEffect, useState } from "react";

const TYPE_STYLES = {
    success: {
        bar: "bg-emerald-500",
        iconWrapper: "bg-emerald-100 text-emerald-600",
        icon: (
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        ),
    },
    error: {
        bar: "bg-rose-500",
        iconWrapper: "bg-rose-100 text-rose-600",
        icon: (
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        ),
    },
    warning: {
        bar: "bg-amber-500",
        iconWrapper: "bg-amber-100 text-amber-600",
        icon: (
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z" />
        ),
    },
    info: {
        bar: "bg-sky-500",
        iconWrapper: "bg-sky-100 text-sky-600",
        icon: (
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        ),
    },
};

/**
 * A single notification. Animates in on mount and out when `toast.leaving`
 * is set by the provider. Auto-dismiss timing is owned by ToastProvider;
 * hovering pauses it (see onPause/onResume).
 */
export default function Toast({ toast, onDismiss, onPause, onResume }) {
    const [entered, setEntered] = useState(false);
    const style = TYPE_STYLES[toast.type] ?? TYPE_STYLES.info;
    const visible = entered && !toast.leaving;

    useEffect(() => {
        // Next frame so the enter transition runs from the hidden state.
        const frame = requestAnimationFrame(() => setEntered(true));
        return () => cancelAnimationFrame(frame);
    }, []);

    return (
        <div
            role={toast.type === "error" ? "alert" : "status"}
            onMouseEnter={() => onPause(toast.id)}
            onMouseLeave={() => onResume(toast.id)}
            className={`group pointer-events-auto relative overflow-hidden rounded-2xl bg-white shadow-xl shadow-slate-900/10 ring-1 ring-slate-900/5 transition-all duration-300 ease-out ${
                visible
                    ? "translate-x-0 scale-100 opacity-100"
                    : "translate-x-4 scale-95 opacity-0 sm:translate-x-6"
            }`}
        >
            <div className="flex items-start gap-3 p-4">
                <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${style.iconWrapper}`}
                >
                    <svg
                        viewBox="0 0 24 24"
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        aria-hidden="true"
                    >
                        {style.icon}
                    </svg>
                </span>

                <div className="min-w-0 flex-1 pt-0.5">
                    {toast.title && (
                        <p className="text-sm font-semibold text-slate-900">
                            {toast.title}
                        </p>
                    )}
                    <p className="text-sm leading-5 text-slate-600">{toast.message}</p>
                </div>

                <button
                    type="button"
                    onClick={() => onDismiss(toast.id)}
                    aria-label="Dismiss notification"
                    className="shrink-0 rounded-full p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                >
                    <svg
                        viewBox="0 0 24 24"
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        aria-hidden="true"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>

            {/* Auto-dismiss progress bar (pauses on hover, like the timer) */}
            <div
                className={`toast-progress absolute inset-x-0 bottom-0 h-1 origin-left ${style.bar} group-hover:[animation-play-state:paused]`}
                style={{ animationDuration: `${toast.duration}ms` }}
            />
        </div>
    );
}

/** Fixed, responsive stack that renders every active toast. */
export function ToastViewport({ toasts, onDismiss, onPause, onResume }) {
    return (
        <div
            aria-live="polite"
            className="pointer-events-none fixed inset-x-4 top-4 z-[100] flex flex-col gap-3 sm:inset-x-auto sm:right-4 sm:w-96 sm:max-w-[calc(100vw-2rem)]"
        >
            {toasts.map((toast) => (
                <Toast
                    key={toast.id}
                    toast={toast}
                    onDismiss={onDismiss}
                    onPause={onPause}
                    onResume={onResume}
                />
            ))}
        </div>
    );
}
