import Image from "next/image";

export function GitHubMark() {
  return (
    <svg
      aria-hidden="true"
      className="mark"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M12 .8C5.66.8.5 5.9.5 12.24a11.5 11.5 0 0 0 7.87 10.88c.58.1.79-.25.79-.56v-2.17c-3.2.7-3.87-1.35-3.87-1.35-.52-1.34-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.09 1.78 1.19 1.78 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.74.4-1.25.73-1.54-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.29 1.18-3.1-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.19-1.49 3.16-1.18 3.16-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.84 1.18 3.1 0 4.42-2.7 5.39-5.26 5.68.41.35.78 1.05.78 2.12v3.19c0 .31.2.67.79.56a11.5 11.5 0 0 0 7.8-10.88C23.5 5.9 18.35.8 12 .8Z" />
    </svg>
  );
}
export function OpenLinkMark() {
  return (
    <Image
      src="/favicon.ico"
      alt=""
      width={24}
      height={24}
      unoptimized
      className="size-6 shrink-0"
    />
  );
}
export function LinkedInMark() {
  return (
    <svg
      aria-hidden="true"
      className="mark"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path
        fillRule="evenodd"
        d="M3 1h18c1.1 0 2 .9 2 2v18a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2Zm1.3 8.25v10.56h3.25V9.25H4.3Zm1.63-5.27a1.89 1.89 0 1 0 0 3.78 1.89 1.89 0 1 0 0-3.78Zm3.8 5.27v10.56h3.28v-5.24c0-1.39.27-2.74 1.97-2.74 1.68 0 1.7 1.58 1.7 2.82v5.16h3.28v-5.82c0-2.86-.62-5.03-3.95-5.03-1.59 0-2.64.87-3.08 1.69h-.05v-1.4H9.73Z"
      />
    </svg>
  );
}
