import { SiteHeader } from "@/component/landing/site-header";
import ProviderGateway from "@/component/landing/provider-ecosystem";
import { Faq } from "@/component/landing/faq";
import { SiteFooter } from "@/component/landing/site-footer";
import { WhyOpenLink } from "@/component/landing/why-openlink";
import { Hero } from "@/component/landing/hero";
import { RequestFlow } from "@/component/landing/code-sample";
const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"
).replace(/\/$/, "");
export default function Page() {
  return (
    <>
      <main className="mx-auto flex w-full max-w-[1200px] min-w-0 flex-col gap-24 px-5 pt-3 pb-16 font-sans">
        <SiteHeader />
        <Hero />
        {/* <ProductPreview /> */}
        <WhyOpenLink />
        <RequestFlow />
        <ProviderGateway />
        <Faq />
        <SiteFooter />
      </main>
    </>
  );
}
