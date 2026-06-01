// Red's verbatim words. DO NOT EDIT, COMPRESS, OR PARAPHRASE.

type Slide =
  | { kind: "text"; text: string | string[]; image?: "rtpj" | "rdlpfc" }
  | {
      kind: "traits";
      header: string;
      traits: string[];
      image: "rtpj" | "rdlpfc";
    }
  | { kind: "list"; lead: string; items: string[] };

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const IMG = {
  rtpj: `${BASE}/brain-scans/rtpj.png`,
  rdlpfc: `${BASE}/brain-scans/rdlpfc.jpg`,
};

const SLIDES: Slide[] = [
  { kind: "text", text: "Discovery" },
  {
    kind: "text",
    text: "There's a brain scan study that was done within the last year that provides unambiguous evidence that low-autistic-trait people and high-autistic-trait people activate different parts of their brains while navigating conversation with another human, in ways that likely explain much of what we've been navigating kerfuffle-wise.",
  },
  { kind: "text", text: "The study shows that:" },
  {
    kind: "text",
    text: "Low-autistic-trait people process conversation through their rTPJ (right temporo-parietal junction).",
    image: "rtpj",
  },
  {
    kind: "text",
    text: "High-autistic-trait people process conversation through their rDLPFC (right dorsolateral prefrontal cortex).",
    image: "rdlpfc",
  },
  {
    kind: "traits",
    header:
      "Some meaningful characteristics of the rTPJ / low-autistic-trait route:",
    traits: [
      "Mentalizing hub. Automatic inference of what's going on in someone else's mind, \u201creading between the lines.\u201d",
      "Self/other boundary built in. The line between \u201cme\u201d and \u201cthem\u201d is maintained automatically, without effort.",
      "Social filter pre-installed. Incoming signals arrive pre-sorted, pre-categorized, pre-weighted for relevance.",
      "Top-down processing. Incoming signal is fitted to a pre-built model of the situation; the model fills in what's not there.",
      "Automatic. Runs continuously, below conscious awareness.",
      "Output reaches awareness as comprehension, not as deliberate guessing.",
      "Fast. Inference arrives at the speed of perception itself.",
      "Cheap. Runs in the background; does not consume conscious attention or energy.",
    ],
    image: "rtpj",
  },
  {
    kind: "traits",
    header:
      "Some meaningful characteristics of the rDLPFC / high-autistic-trait route:",
    traits: [
      "Executive function hub. Deliberate, conscious cognitive control.",
      "Self/other boundary handled deliberately. Not automatic. Rebuilt by explicit attention.",
      "No pre-installed social filter. Every incoming signal processed from raw input.",
      "Bottom-up (data-driven).",
      "Manual. Fully conscious; uses attention, working memory, energy. Also makes it highly adaptive.",
      "No automatic certainty. Certainty has to be earned through explicit reasoning.",
      "Slow. Explicit reasoning takes time.",
      "Expensive. Every social interaction consumes massive amounts of cognitive bandwidth.",
    ],
    image: "rdlpfc",
  },
  {
    kind: "list",
    lead: "This study finally gives evidence for the thing I've been trying to describe my whole life: that I feel like language in the context of unspoken \u201csocial rules\u201d is:",
    items: [
      "a language I have never spoken,",
      "that is absolutely not true for me the most of the time,",
      "that I don't have access to even if I wanted it to be true for me,",
      "but that I can sort of guess and very awkwardly make up for \u2014 and pretend to go along with for short bursts of time with bottom-up processing using pattern recognition \u2014 which is a form of masking that leads to massive physiological burnout.",
    ],
  },
  {
    kind: "text",
    text: [
      "Dr. Damian Milton, a man diagnosed with Aspergers whose own experiences and son's diagnosis of autism led him to discover the Double Empathy Problem in 2012 has been working for years to bring awareness to how damaging it is to treat high-autistic-trait individuals as if they are somehow mentally or emotionally deficient simply because we see reality from different-but-no-less-valid-or-true perspectives.",
      "(And I would add that in fact maybe some fresh perspectives on reality could be really helpful right about now, as long as we can find a way to translate across this mutual brain-map-gap.)",
    ],
  },
  {
    kind: "text",
    text: [
      "Can we all be curious about this brain mapping discovery together? Curious about what this could all mean and the possibilities it might open for our Blueprint of We, and a potential Blueprint of Community/Society (as in me to we to community)?",
      "Do you share my sense of wonder about how wild it is to consider the potential implications of this study, that the root cause of our relational challenges may be that we use different parts of our brains to navigate communication?",
    ],
  },
];

const GOLD_TEXT_STYLE = {
  backgroundImage:
    "linear-gradient(180deg, #fff3d6 0%, #f3c97a 50%, #c9893f 100%)",
  WebkitBackgroundClip: "text" as const,
  backgroundClip: "text" as const,
  WebkitTextFillColor: "transparent" as const,
  color: "transparent",
};

function fontSizeFor(text: string): string {
  const n = text.length;
  if (n < 25) return "7vmin";
  if (n < 80) return "4.2vmin";
  if (n < 160) return "3.4vmin";
  if (n < 300) return "2.8vmin";
  if (n < 500) return "2.4vmin";
  if (n < 800) return "2.1vmin";
  return "1.95vmin";
}

function TextSlide({
  text,
  image,
}: {
  text: string | string[];
  image?: "rtpj" | "rdlpfc";
}) {
  const paragraphs = Array.isArray(text) ? text : [text];
  const combinedLength = paragraphs.reduce((sum, p) => sum + p.length, 0);
  const baseFontSize = fontSizeFor("x".repeat(combinedLength));

  if (!image) {
    return (
      <section
        className="flex min-h-screen w-full items-center justify-center px-[8vw]"
        style={{ background: "#170d22" }}
      >
        <div className="max-w-[80ch] text-center">
          {paragraphs.map((p, i) => (
            <p
              key={i}
              style={{
                fontFamily: "var(--font-inter), system-ui, sans-serif",
                fontSize: baseFontSize,
                lineHeight: 1.5,
                letterSpacing: "0.01em",
                marginBottom:
                  i < paragraphs.length - 1 ? "2.6vh" : 0,
                ...GOLD_TEXT_STYLE,
              }}
            >
              {p}
            </p>
          ))}
        </div>
      </section>
    );
  }
  return (
    <section
      className="flex min-h-screen w-full items-center justify-center gap-[5vw] px-[6vw]"
      style={{ background: "#170d22" }}
    >
      <div className="flex flex-1 justify-end">
        <div className="max-w-[42ch] text-right">
          {paragraphs.map((p, i) => (
            <p
              key={i}
              style={{
                fontFamily: "var(--font-inter), system-ui, sans-serif",
                fontSize: "3.2vmin",
                lineHeight: 1.45,
                letterSpacing: "0.01em",
                marginBottom:
                  i < paragraphs.length - 1 ? "2.2vh" : 0,
                ...GOLD_TEXT_STYLE,
              }}
            >
              {p}
            </p>
          ))}
        </div>
      </div>
      <div className="flex flex-1 justify-start">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={IMG[image]}
          alt={image === "rtpj" ? "rTPJ brain scan" : "rDLPFC brain scan"}
          style={{
            maxWidth: "40vw",
            maxHeight: "70vh",
            width: "auto",
            height: "auto",
            objectFit: "contain",
            borderRadius: "0.8vmin",
          }}
        />
      </div>
    </section>
  );
}

function splitTrait(text: string): { title: string; description: string } {
  const idx = text.indexOf(". ");
  if (idx === -1) return { title: text, description: "" };
  return {
    title: text.slice(0, idx + 1),
    description: text.slice(idx + 2),
  };
}

const TRAIT_TITLE_COLOR = "#f3c97a";
const TRAIT_DESC_COLOR = "#c9893f";
const HEADER_COLOR = "#fff3d6";

function TraitsSlide({
  header,
  traits,
  image,
}: {
  header: string;
  traits: string[];
  image: "rtpj" | "rdlpfc";
}) {
  return (
    <section
      className="flex min-h-screen w-full items-center justify-center gap-[4vw] px-[5vw] py-[5vh]"
      style={{ background: "#170d22" }}
    >
      <div className="flex flex-1 items-center justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={IMG[image]}
          alt={image === "rtpj" ? "rTPJ brain scan" : "rDLPFC brain scan"}
          style={{
            maxWidth: "38vw",
            maxHeight: "75vh",
            width: "auto",
            height: "auto",
            objectFit: "contain",
            borderRadius: "0.8vmin",
          }}
        />
      </div>
      <div className="flex flex-[1.4] flex-col justify-center">
        <h2
          style={{
            fontFamily: "var(--font-inter), system-ui, sans-serif",
            fontSize: "2.6vmin",
            fontWeight: 500,
            lineHeight: 1.35,
            marginBottom: "3vh",
            letterSpacing: "0.01em",
            color: HEADER_COLOR,
          }}
        >
          {header}
        </h2>
        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {traits.map((t, i) => {
            const { title, description } = splitTrait(t);
            return (
              <li
                key={i}
                style={{
                  fontFamily: "var(--font-inter), system-ui, sans-serif",
                  fontSize: "1.85vmin",
                  lineHeight: 1.45,
                  marginBottom: "1.6vh",
                  letterSpacing: "0.005em",
                }}
              >
                <span style={{ color: TRAIT_TITLE_COLOR, fontWeight: 500 }}>
                  {title}
                </span>
                {description && (
                  <>
                    {" "}
                    <span style={{ color: TRAIT_DESC_COLOR }}>
                      {description}
                    </span>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function ListSlide({ lead, items }: { lead: string; items: string[] }) {
  return (
    <section
      className="flex min-h-screen w-full items-center justify-center px-[8vw] py-[6vh]"
      style={{ background: "#170d22" }}
    >
      <div className="w-full max-w-[78ch]">
        <p
          style={{
            fontFamily: "var(--font-inter), system-ui, sans-serif",
            fontSize: "2.4vmin",
            lineHeight: 1.5,
            letterSpacing: "0.01em",
            marginBottom: "3.4vh",
            color: HEADER_COLOR,
          }}
        >
          {lead}
        </p>
        <ol
          style={{
            listStyle: "none",
            padding: 0,
            margin: 0,
            counterReset: "list-counter",
          }}
        >
          {items.map((t, i) => (
            <li
              key={i}
              style={{
                fontFamily: "var(--font-inter), system-ui, sans-serif",
                fontSize: "2vmin",
                lineHeight: 1.5,
                letterSpacing: "0.005em",
                marginBottom: "2vh",
                paddingLeft: "3.4ch",
                position: "relative",
                color: TRAIT_DESC_COLOR,
              }}
            >
              <span
                style={{
                  position: "absolute",
                  left: 0,
                  color: TRAIT_TITLE_COLOR,
                  fontWeight: 500,
                }}
              >
                {i + 1}.
              </span>
              {t}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default function Slides() {
  return (
    <div className="relative z-10 w-full">
      {SLIDES.map((slide, i) => (
        <div key={i}>
          {slide.kind === "text" ? (
            <TextSlide text={slide.text} image={slide.image} />
          ) : slide.kind === "traits" ? (
            <TraitsSlide
              header={slide.header}
              traits={slide.traits}
              image={slide.image}
            />
          ) : (
            <ListSlide lead={slide.lead} items={slide.items} />
          )}
          <div aria-hidden className="h-screen w-full" />
        </div>
      ))}
      <div aria-hidden style={{ height: "120vh" }} className="w-full" />
    </div>
  );
}
