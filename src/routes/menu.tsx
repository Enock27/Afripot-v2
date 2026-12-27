import { createFileRoute, redirect } from "@tanstack/react-router";
import { DIGITAL_MENU_URL } from "@/lib/digitalMenu";

// The old menu page is replaced by the digital menu. Old links to /menu still work.
export const Route = createFileRoute("/menu")({
  beforeLoad: () => {
    throw redirect({ href: DIGITAL_MENU_URL, replace: true });
  },
});
