import { SectionHeading } from "./section-heading";

function GeminiLogo() {
  return (
    <svg
      height="40"
      viewBox="0 0 150 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Google Gemini"
      className="w-auto"
    >
      {/* Name */}
      <text
        x="50"
        y="28"
        fill="currentColor"
        fontSize="28"
        fontWeight="500"
        letterSpacing="-0.5"
        fontFamily="'Google Sans', 'Product Sans', 'Inter', system-ui, sans-serif"
      >
        Gemini
      </text>
    </svg>
  );
}

function SarvamLogo() {
  return (
    <svg
      height="40"
      viewBox="0 0 150 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Sarvam AI"
      className="w-auto"
    >
      <text
        x="0"
        y="32"
        fill="currentColor"
        fontSize="40"
        fontWeight="800"
        letterSpacing="-1.5"
        fontFamily="'Poppins', 'Montserrat', 'Inter', system-ui, sans-serif"
      >
        sarvam
      </text>
    </svg>
  );
}

const PROVIDERS = [
  { id: "gemini", name: "Google Gemini", Logo: GeminiLogo },
  { id: "sarvam", name: "Sarvam AI", Logo: SarvamLogo },
];

export function ProviderEcosystem() {
  return (
    <section
      id="providers"
      className="flex w-full min-w-0 scroll-mt-24 flex-col gap-8"
    >
      <SectionHeading
        title="Two working adapters."
        body="Choose a provider explicitly in your request. These are the integrations currently registered in OpenLink."
      />

      <div className="grid grid-cols-2 border border-line border-none">
        {PROVIDERS.map(({ id, name, Logo }) => (
          <div
            key={id}
            title={name}
            className="flex min-w-0 items-center justify-center px-4 py-6 text-ink transition-colors first:border-r first:border-line hover:bg-black/[0.02] sm:py-12"
          >
            <Logo />
          </div>
        ))}
      </div>
    </section>
  );
}
