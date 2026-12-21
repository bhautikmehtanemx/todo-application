import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
} from "react";
import { ToastViewport } from "../components/Toast";

const ToastContext = createContext(null);

const DEFAULT_TITLES = {
    success: "Success",
    error: "Error",
    warning: "Warning",
    info: "Info",
};

const DEFAULT_DURATION = 4000; // ms
const EXIT_ANIMATION_MS = 300;
const MAX_TOASTS = 5;

const VALID_TYPES = new Set(Object.keys(DEFAULT_TITLES));

let nextId = 0;

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);
    // id -> { handle, startedAt, remaining }
    const timers = useRef(new Map());

    const clearTimer = useCallback((id) => {
        const timer = timers.current.get(id);
        if (timer) {
            clearTimeout(timer.handle);
            timers.current.delete(id);
        }
    }, []);

    const dismiss = useCallback(
        (id) => {
            clearTimer(id);
            setToasts((prev) => {
                if (!prev.some((toast) => toast.id === id && !toast.leaving)) {
                    return prev;
                }
                return prev.map((toast) =>
                    toast.id === id ? { ...toast, leaving: true } : toast
                );
            });
            // Let the exit transition finish before removing from the DOM.
            setTimeout(() => {
                setToasts((prev) => prev.filter((toast) => toast.id !== id));
            }, EXIT_ANIMATION_MS);
        },
        [clearTimer]
    );

    const schedule = useCallback(
        (id, duration) => {
            clearTimer(id);
            const handle = setTimeout(() => dismiss(id), duration);
            timers.current.set(id, {
                handle,
                startedAt: Date.now(),
                remaining: duration,
            });
        },
        [clearTimer, dismiss]
    );

    const notify = useCallback(
        (type, message, options = {}) => {
            const id = ++nextId;
            const duration = options.duration ?? DEFAULT_DURATION;
            const toast = {
                id,
                type: VALID_TYPES.has(type) ? type : "info",
                title: options.title ?? DEFAULT_TITLES[type] ?? DEFAULT_TITLES.info,
                message,
                duration,
                leaving: false,
            };
            setToasts((prev) => [...prev.slice(-(MAX_TOASTS - 1)), toast]);
            schedule(id, duration);
            return id;
        },
        [schedule]
    );

    const success = useCallback(
        (message, options) => notify("success", message, options),
        [notify]
    );
    const error = useCallback(
        (message, options) => notify("error", message, options),
        [notify]
    );
    const warning = useCallback(
        (message, options) => notify("warning", message, options),
        [notify]
    );
    const info = useCallback(
        (message, options) => notify("info", message, options),
        [notify]
    );

    // Pause the auto-dismiss countdown while hovering so users can read it.
    const pause = useCallback(
        (id) => {
            const timer = timers.current.get(id);
            if (!timer) return;
            clearTimeout(timer.handle);
            timer.remaining = Math.max(timer.remaining - (Date.now() - timer.startedAt), 0);
        },
        []
    );

    const resume = useCallback(
        (id) => {
            const timer = timers.current.get(id);
            if (!timer) return;
            schedule(id, timer.remaining);
        },
        [schedule]
    );

    useEffect(() => {
        const timersMap = timers.current;
        return () => {
            timersMap.forEach((timer) => clearTimeout(timer.handle));
            timersMap.clear();
        };
    }, []);

    return (
        <ToastContext.Provider
            value={{ notify, success, error, warning, info, dismiss }}
        >
            {children}
            <ToastViewport
                toasts={toasts}
                onDismiss={dismiss}
                onPause={pause}
                onResume={resume}
            />
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error("useToast must be used within a ToastProvider");
    }
    return context;
}
