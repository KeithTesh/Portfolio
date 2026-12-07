"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

type ConfirmOptions = {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  intent?: "default" | "danger";
};

type PromptOptions = {
  title: string;
  message: string;
  fieldLabel: string;
  placeholder?: string;
  initialValue?: string;
  submitLabel?: string;
  cancelLabel?: string;
};

type DialogRequest =
  | ({ kind: "confirm" } & ConfirmOptions)
  | ({ kind: "prompt" } & PromptOptions);
type DialogResult = boolean | string | null;
type DialogContextValue = {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  prompt: (options: PromptOptions) => Promise<string | null>;
};

const DialogContext = createContext<DialogContextValue | null>(null);

export function useAdminDialog() {
  const context = useContext(DialogContext);
  if (!context) throw new Error("Admin dialogs must be used inside AdminDialogProvider.");
  return context;
}

export function AdminDialogProvider({ children }: { children: ReactNode }) {
  const [dialog, setDialog] = useState<DialogRequest | null>(null);
  const resolver = useRef<((result: DialogResult) => void) | null>(null);

  const confirm = useCallback((options: ConfirmOptions) => new Promise<boolean>((resolve) => {
    resolver.current = (result) => resolve(result === true);
    setDialog({ kind: "confirm", ...options });
  }), []);

  const prompt = useCallback((options: PromptOptions) => new Promise<string | null>((resolve) => {
    resolver.current = (result) => resolve(typeof result === "string" ? result : null);
    setDialog({ kind: "prompt", ...options });
  }), []);

  const finish = useCallback((result: DialogResult) => {
    const resolve = resolver.current;
    resolver.current = null;
    setDialog(null);
    resolve?.(result);
  }, []);

  const contextValue = useMemo(() => ({ confirm, prompt }), [confirm, prompt]);

  return (
    <DialogContext.Provider value={contextValue}>
      {children}
      {dialog && <DialogSurface dialog={dialog} onFinish={finish} />}
    </DialogContext.Provider>
  );
}

function DialogSurface({
  dialog,
  onFinish,
}: {
  dialog: DialogRequest;
  onFinish: (result: DialogResult) => void;
}) {
  const [value, setValue] = useState(dialog.kind === "prompt" ? dialog.initialValue ?? "" : "");
  const titleId = useId();
  const messageId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (dialog.kind === "prompt") inputRef.current?.focus();
    else cancelRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onFinish(dialog.kind === "confirm" ? false : null);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dialog, onFinish]);

  function cancel() {
    onFinish(dialog.kind === "confirm" ? false : null);
  }

  return (
    <div
      className="fixed inset-0 z-[120] grid place-items-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) cancel();
      }}
    >
      <section
        role={dialog.kind === "confirm" ? "alertdialog" : "dialog"}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={messageId}
        className="w-full max-w-md rounded-2xl border border-[#403552] bg-[#151020] p-5 shadow-2xl sm:p-6"
      >
        <p className="eyebrow">Control center</p>
        <h2 id={titleId} className="mt-2 text-xl font-bold">{dialog.title}</h2>
        <p id={messageId} className="mt-2 text-sm leading-6 text-[#a8a1b8]">{dialog.message}</p>

        {dialog.kind === "prompt" ? (
          <form
            className="mt-5 space-y-5"
            onSubmit={(event) => {
              event.preventDefault();
              const trimmed = value.trim();
              if (trimmed) onFinish(trimmed);
            }}
          >
            <label className="block space-y-2 text-sm text-[#c8c1d4]">
              <span>{dialog.fieldLabel}</span>
              <input
                ref={inputRef}
                className="admin-input"
                value={value}
                onChange={(event) => setValue(event.target.value)}
                placeholder={dialog.placeholder}
                required
              />
            </label>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button ref={cancelRef} type="button" className="secondary-button" onClick={cancel}>
                {dialog.cancelLabel ?? "Cancel"}
              </button>
              <button type="submit" className="primary-button" disabled={!value.trim()}>
                {dialog.submitLabel ?? "Save"}
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button ref={cancelRef} type="button" className="secondary-button" onClick={cancel}>
              {dialog.cancelLabel ?? "Cancel"}
            </button>
            <button
              type="button"
              className={dialog.intent === "danger"
                ? "secondary-button !border-rose-500/40 !bg-rose-500/10 !text-rose-100 hover:!bg-rose-500/20"
                : "primary-button"}
              onClick={() => onFinish(true)}
            >
              {dialog.confirmLabel ?? "Confirm"}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
