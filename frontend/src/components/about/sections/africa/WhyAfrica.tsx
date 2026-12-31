import SafeImage from "@/components/shared/SafeImage";
import SectionHeading from "@/components/shared/section-heading/SectionHeading";
import Reveal from "@/components/shared/motion/Reveal";

// Illustrative Pexels photo (Pexels License, Kampus Production) of a young African
// builder focused on his laptop; replace with an own shoot photo when available.
const AFRICA_IMAGE =
  "https://images.pexels.com/photos/5940710/pexels-photo-5940710.jpeg?auto=compress&cs=tinysrgb&w=1600";
const HUBS = "Accra / Lagos / Nairobi / Kigali";

export default function WhyAfrica() {
  return (
    <section className="relative bg-tsl-black-soft py-20 sm:py-28">
      <div className="mx-auto w-full max-w-container px-6 sm:px-10 lg:px-16 xl:px-20">
        <Reveal>
          <div className="relative aspect-[16/9] overflow-hidden rounded-[32px] bg-tsl-surface sm:aspect-[21/9]">
            <SafeImage
              src={AFRICA_IMAGE}
              alt="Illustrative photo of a young African builder focused on his laptop"
              fill
              unoptimized
              sizes="(max-width: 1280px) 100vw, 1200px"
              className="object-cover object-center grayscale-[20%]"
            />
            <div className="absolute inset-0 bg-tsl-black/45" />

            <span className="absolute bottom-4 left-4 rounded-full bg-tsl-black/80 px-3 py-1.5 text-[9px] font-medium uppercase tracking-[0.18em] text-tsl-white backdrop-blur-sm sm:bottom-6 sm:left-6">
              {HUBS}
            </span>
          </div>
        </Reveal>

        <div className="mt-10">
          <SectionHeading
            eyebrow="Why Africa"
            title="The next decade is being built here."
            description="African builders are solving some of the most critical structural challenges in the world today."
          />

          <div className="mt-8 grid gap-8 md:grid-cols-2 lg:gap-12">
            <Reveal>
              <div className="space-y-5 font-inter text-sm leading-relaxed text-tsl-white-soft/75 sm:text-base">
                <p className="text-base text-tsl-white/90 sm:text-lg">
                  From energy access and agricultural distribution to
                  healthcare delivery and localized financial infrastructure,
                  innovation across the continent is practical, resilient, and
                  deeply contextual.
                </p>
                <p>
                  Startups across different regions operate within distinct
                  market dynamics, regulatory environments, and community
                  needs.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="space-y-5 font-inter text-sm leading-relaxed text-tsl-white-soft/75 sm:text-base">
                <p>
                  The Startup Lens is dedicated to making these builders
                  visible while they are actively doing the work, helping ideas
                  and people get the attention they deserve.
                </p>
                <p className="text-tsl-grey">
                  The work is already happening. The lens is how more people
                  get to see it.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
