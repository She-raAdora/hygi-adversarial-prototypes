import type { Ref } from "react";
import { MessageCircleQuestion, X } from "lucide-react";

type HelpChatButtonProps = {
  open: boolean;
  onClick: () => void;
  buttonRef?: Ref<HTMLButtonElement>;
};

/** Lightweight launcher kept available while the full Helper module is deferred. */
export function HelpChatButton({ open, onClick, buttonRef }: HelpChatButtonProps) {
  return (
    <button
      type="button"
      ref={buttonRef}
      onClick={onClick}
      aria-expanded={open}
      aria-controls="hygi-help-panel"
      aria-haspopup="dialog"
      aria-label={open ? "Close help chat" : "Open help chat"}
      className="flex h-14 w-14 min-h-14 min-w-14 items-center justify-center rounded-full text-primary-foreground transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      style={{ background: "var(--gradient-hero)", boxShadow: "var(--shadow-glow)" }}
    >
      {open ? (
        <X className="h-6 w-6" aria-hidden="true" />
      ) : (
        <MessageCircleQuestion className="h-6 w-6" aria-hidden="true" />
      )}
    </button>
  );
}
