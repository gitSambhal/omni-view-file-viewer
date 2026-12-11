/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 */

import React from 'react';
import { ToastMessage } from '../types/file';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

interface ToastProps {
  toasts: ToastMessage[];
  onRemove: (id: string) => void;
}

export const ToastContainer: React.FC<ToastProps> = ({ toasts, onRemove }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      role="region"
      aria-label="Notifications"
      className="fixed bottom-9 right-4 z-[100001] flex flex-col gap-2 max-w-[340px] w-[calc(100vw-2rem)] pointer-events-none select-none"
    >
      {toasts.map(toast => {
        let icon = <Info className="w-4 h-4 text-primary shrink-0" />;

        if (toast.type === 'success') {
          icon = <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />;
        } else if (toast.type === 'error') {
          icon = <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />;
        } else if (toast.type === 'warning') {
          icon = <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />;
        }

        return (
          <div
            key={toast.id}
            className="studio-surface pointer-events-auto px-3 py-2.5 rounded-[6px] border border-border bg-popover text-popover-foreground shadow-[0_10px_28px_rgba(0,0,0,0.2)] flex items-start gap-2.5 transition-all transform animate-in fade-in slide-in-from-bottom-2 duration-150"
          >
            <div className="mt-0.5">{icon}</div>
            <div className="flex-1 min-w-0">
              <h5 className="font-semibold text-xs text-foreground leading-snug">{toast.title}</h5>
              <p className="text-[11.5px] text-muted-foreground mt-0.5 leading-snug break-words">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => onRemove(toast.id)}
              className="text-muted-foreground hover:text-foreground p-1 -mr-1 -mt-0.5 rounded-md hover:bg-muted transition-colors cursor-pointer shrink-0"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
