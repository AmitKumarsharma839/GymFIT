"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SessionProvider } from "next-auth/react";
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import styles from "./providers.module.css";

type Toast = { id: number; message: string; tone?: "success" | "error" };

const ToastContext = createContext<{ notify: (message: string, tone?: Toast["tone"]) => void }>({
  notify: () => undefined
});

export function useToast() {
  return useContext(ToastContext);
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  const [toasts, setToasts] = useState<Toast[]>([]);

  const notify = useCallback((message: string, tone: Toast["tone"] = "success") => {
    const id = Date.now();
    setToasts((items) => [...items, { id, message, tone }]);
    window.setTimeout(() => setToasts((items) => items.filter((item) => item.id !== id)), 3500);
  }, []);

  const value = useMemo(() => ({ notify }), [notify]);

  return (
    <SessionProvider>
      <QueryClientProvider client={queryClient}>
        <ToastContext.Provider value={value}>
          {children}
          <div className={styles.toasts}>
            {toasts.map((toast) => (
              <div key={toast.id} className={`${styles.toast} ${toast.tone === "error" ? styles.error : ""}`}>
                {toast.message}
              </div>
            ))}
          </div>
        </ToastContext.Provider>
      </QueryClientProvider>
    </SessionProvider>
  );
}
