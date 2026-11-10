import { SiteHeader } from "@/component/landing/site-header";
import { ArchitectureFlow } from "@/component/landing/architecture-flow";
import { ProviderEcosystem } from "@/component/landing/provider-ecosystem";
import { QuickStart } from "@/component/landing/quick-start";
import { Faq } from "@/component/landing/faq";
import { SiteFooter } from "@/component/landing/site-footer";
import { TechSkill } from "@/component/landing/code-sample";
import { Eyebrow } from "@/component/landing/section-heading";
export default function Page() {
  return (
    <main className="mx-auto flex w-full max-w-[1160px] min-w-0 flex-col gap-16 px-5 pt-8 pb-12 font-sans md:pt-12">
      <SiteHeader />
      <section id="product" className="w-full max-w-3xl scroll-mt-20">
        <h1 className="mt-5 text-hero text-ink">
          One gateway.
          <br />
          <span className="text-ink">Gemini and Sarvam.</span>
        </h1>
        <p className="mt-4 max-w-2xl text-[12px] leading-snug text-ink-muted text-pretty">
          Send one predictable request to Gemini or Sarvam. OpenLink validates
          each request, enforces key limits, and returns a consistent response.
        </p>

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]"></div>
      </section>
      <TechSkill />
      <ArchitectureFlow />
      <ProviderEcosystem />
      <QuickStart />
      <Faq />
      <SiteFooter />
    </main>
  );
}
