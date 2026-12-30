// The page has 20px or 32px gutters, and the frame adds 6% on each side.
import desktopDashboard from "@/public/OpenLink-Dashboard.png";
import mobileDashboard from "@/public/OpenLink-Dashboard-Mobile.webp";
import { getImageProps } from "next/image";
import { alt } from "@/app/opengraph-image";
export function DashboardDemo() {
  const { props: desktop } = getImageProps({
    src: desktopDashboard,
    alt,
    sizes: "(min-width: 1200px) 1000px, calc(88vw - 56px)",
  });

  const { props: mobile } = getImageProps({
    src: mobileDashboard,
    alt,
    sizes: "calc(88vw - 35px)",
    loading: "eager",
    fetchPriority: "high",
  });

  return (
    <section aria-label="OpenLink dashboard preview" className="mt-18 w-full">
      <picture className="mx-auto block max-w-[1200px] overflow-hidden bg-[url('/background.avif')] bg-cover bg-center p-[6%] sm:rounded-3xl">
        <source
          media="(min-width: 768px)"
          srcSet={desktop.srcSet ?? desktop.src}
          sizes={desktop.sizes}
          width={desktop.width}
          height={desktop.height}
        />
        <img
          {...mobile}
          alt={alt}
          className="block h-auto w-full rounded-lg sm:rounded-2xl"
        />
      </picture>
    </section>
  );
}
