"use client";

import { lazy, memo, Suspense } from "react";
import type { StreamdownProps } from "streamdown";
import { cn } from "@/lib/utils";

// Markdown, code highlighting and diagram support are needed only for a
// rendered response, not for the closed Helper or its empty opening state.
const Streamdown = lazy(() =>
  import("streamdown").then(({ Streamdown: component }) => ({
    default: component,
  })),
);

export type MessageResponseProps = StreamdownProps;

export const MessageResponse = memo(
  ({ className, ...props }: MessageResponseProps) => (
    <Suspense fallback={null}>
      <Streamdown
        className={cn(
          "size-full [&>*:first-child]:mt-0 [&>*:last-child]:mb-0",
          className,
        )}
        {...props}
      />
    </Suspense>
  ),
  (prevProps, nextProps) =>
    prevProps.children === nextProps.children &&
    nextProps.isAnimating === prevProps.isAnimating,
);

MessageResponse.displayName = "MessageResponse";
