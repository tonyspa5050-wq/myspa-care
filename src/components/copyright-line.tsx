import { useRouterState } from "@tanstack/react-router";
import { copyrightLine } from "@/lib/copyright";

export function CopyrightLine() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const home = pathname === "/";

  return (
    <p
      className={`px-4 pt-2 text-center text-base leading-relaxed text-ink ${
        home ? "pb-24 sm:pb-8" : "pb-8"
      }`}
    >
      {copyrightLine()}
    </p>
  );
}
