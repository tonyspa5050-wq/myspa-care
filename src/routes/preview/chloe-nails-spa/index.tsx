import { createFileRoute } from "@tanstack/react-router";
import { ChloeSlotCalendar } from "@/components/chloe-preview/calendar";
import { ChloeServiceMenu } from "@/components/chloe-preview/menu";
import { ChloePreviewShell } from "@/components/chloe-preview/shell";
import { CHLOE_SALON } from "@/data/chloe-nails-spa";

export const Route = createFileRoute("/preview/chloe-nails-spa/")({
  component: ChloeMenuPreviewPage,
  head: () => ({
    meta: [
      { title: `${CHLOE_SALON.name} · Partner Preview` },
      {
        name: "description",
        content: `${CHLOE_SALON.name} partner preview mockup with the salon menu and sample booked and open slots.`,
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function ChloeMenuPreviewPage() {
  return (
    <ChloePreviewShell>
      <ChloeServiceMenu />
      <ChloeSlotCalendar />
    </ChloePreviewShell>
  );
}
