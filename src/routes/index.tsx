import { createFileRoute } from "@tanstack/react-router";
import { WeddingForm } from "@/components/wedding/WeddingForm";
import { Divider, FloralCorner, Lotus, Petals } from "@/components/wedding/Ornaments";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Wedding Invitation Details | SainoX" },
      { name: "description", content: "Share your wedding details with SainoX to create a personalised digital wedding invitation." },
      { property: "og:title", content: "Wedding Invitation Details | SainoX" },
      { property: "og:description", content: "Share your wedding details with SainoX to create a personalised digital wedding invitation." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <Petals />
      <FloralCorner className="pointer-events-none absolute -left-6 -top-6 w-44 sm:w-72" />
      <FloralCorner className="pointer-events-none absolute -right-6 -top-6 w-44 -scale-x-100 sm:w-72" />
      <main className="relative z-10 mx-auto max-w-5xl px-4 pb-24 pt-20 sm:px-8 sm:pt-28">
        <header className="mb-20 text-center sm:mb-28">
          <div className="flex items-center justify-center gap-4">
            <span className="h-px w-12 bg-primary/40 sm:w-32" />
            <span className="font-script text-4xl text-primary sm:text-5xl">SainoX</span>
            <span className="h-px w-12 bg-primary/40 sm:w-32" />
          </div>
          <Lotus className="mx-auto mt-3 h-8 w-12 text-gold" />
          <h1 className="mt-4 font-script text-6xl leading-tight text-primary sm:text-8xl">Wedding Invitation</h1>
          <p className="mt-4 font-serif text-xl italic text-primary/80 sm:text-2xl">Let's create a personalized invitation for your special day</p>
          <div className="mt-8"><Divider /></div>
        </header>
        <WeddingForm />
      </main>
      <FloralCorner className="pointer-events-none absolute -bottom-6 -left-6 w-44 -scale-y-100 sm:w-72" />
      <FloralCorner className="pointer-events-none absolute -bottom-6 -right-6 w-44 -scale-100 sm:w-72" />
    </div>
  );
}
