import dashboardImage from "@/public/dashboard.png";
import Image from "next/image";
export function DashboardDemo() {
  return (
    <>
      <section aria-label="OpenLink dashboard preview" className="mt-18 w-full">
        <div className="overflow-hidden max-w-[1200px] bg-[url('/background.avif')] bg-cover bg-center p-[6%] sm:rounded-3xl">
          <Image
            src={dashboardImage}
            alt="OpenLink dashboard"
            className="block h-auto w-full rounded-lg sm:rounded-2xl"
            sizes="(min-width: 1264px) 1136px, (min-width: 768px) calc(100vw - 64px), calc(100vw - 40px)"
          />
        </div>
      </section>
    </>
  );
}
