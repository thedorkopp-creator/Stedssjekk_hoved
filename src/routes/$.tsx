import { createFileRoute } from "@tanstack/react-router";

import { HazardCheck } from "@/components/grunnsjekk/hazard-check";

const TITLE = "Stedssjekk – utforsk offentlige kart for en adresse i Norge";
const DESCRIPTION =
  "Søk opp en norsk adresse eller et område og se offentlige kartlag for kvikkleire og flom fra NVE samt radon-aktsomhet fra NGU.";

export const Route = createFileRoute("/$")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SharedPlacePage,
});

function SharedPlacePage() {
  return <HazardCheck />;
}
