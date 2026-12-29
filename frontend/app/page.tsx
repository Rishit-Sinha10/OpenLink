import { SiteHeader } from "@/component/landing/site-header";
import { Faq } from "@/component/landing/faq";
import { SiteFooter } from "@/component/landing/site-footer";
import { WhyOpenLink } from "@/component/landing/why-openlink";
import { Hero } from "@/component/landing/hero";
import { RequestFlow } from "@/component/landing/code-sample";
import { DashboardDemo } from "@/component/landing/dashboard-demo";
import { API_BASE_URL } from "@/lib/api-url";
export default function Page() {
  return (
    <main className="mx-auto flex w-full min-w-0 max-w-[1200px] flex-col gap-y-16 px-5 py-6 font-sans md:gap-y-20 md:px-8 lg:gap-y-24">
      <SiteHeader />
      <Hero />
      <DashboardDemo />
      <WhyOpenLink />
      <RequestFlow />
      <Faq />
      <SiteFooter />
    </main>
  );
}
