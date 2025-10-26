"use client";

import dynamic from "next/dynamic";

// Lazy load non-critical components - Client Component only
const FloatingChatButton = dynamic(() => import("@/components/FloatingChatButton"), {
  ssr: false,
  loading: () => null,
});

export default function ClientLayout() {
  return <FloatingChatButton />;
}
