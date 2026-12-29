// Decorative art. The heading and live region convey the actual sign-in state.
export function AuthArt({ sent }: { sent: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className="mx-auto h-[72px] w-[178px] [@media(max-height:700px)]:h-14"
      viewBox="0 0 178 72"
      fill="none"
    >
      <defs>
        <linearGradient
          id="ol-wing"
          x1="68"
          y1="10"
          x2="105"
          y2="59"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#9188ff" />
          <stop offset="1" stopColor="#5145ec" />
        </linearGradient>
        <linearGradient
          id="ol-nose"
          x1="62"
          y1="33"
          x2="114"
          y2="8"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#665aff" />
          <stop offset="1" stopColor="#bbbaff" />
        </linearGradient>
        <path
          id="ol-spark"
          d="M0-5Q.6-.6 4.7 0Q.6.6 0 5Q-.6.6-4.7 0Q-.6-.6 0-5"
        />
      </defs>
      <g fill="currentColor" className="text-[#8980ff]">
        <use href="#ol-spark" transform="translate(53 13) scale(.87)" />
        <use href="#ol-spark" transform="translate(132 37) scale(1.25)" />
        <use href="#ol-spark" transform="translate(145 22) scale(.56)" />
        <circle cx="38" cy="30" r="1.4" opacity=".64" />
        <circle cx="122" cy="56" r="1.6" opacity=".55" />
      </g>
      {sent ? (
        <g>
          <path
            d="m63 28 23-17q3-2 6 0l23 17v27q0 5-5 5H68q-5 0-5-5Z"
            fill="#5040cb"
          />
          <rect
            x="70"
            y="8"
            width="38"
            height="46"
            rx="4"
            fill="#f3f1ff"
            stroke="#c8c2ff"
          />
          <circle cx="89" cy="24.5" r="9.5" fill="#6656ee" />
          <path
            d="m85 24.5 3 3 5-6"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="m63 28 26 17 26-17v27q0 5-5 5H68q-5 0-5-5Z"
            fill="url(#ol-wing)"
          />
          <path
            d="m64 58 22-16q3-2 6 0l22 16q-1 2-4 2H68q-3 0-4-2"
            fill="url(#ol-nose)"
          />
        </g>
      ) : (
        <>
          <path
            d="M9 47c13 17 39 12 41 .4 1-7-7-10-10-4.8-5 10 14 28 35 12"
            stroke="#948bfc"
            strokeWidth="1.45"
            strokeLinecap="round"
            strokeDasharray="3 4"
          />
          <g strokeLinejoin="round" strokeWidth="1.6">
            <path
              d="m61 29 55-21-36 32Z"
              fill="url(#ol-nose)"
              stroke="url(#ol-nose)"
            />
            <path d="m80 40 36-32-33 47Z" fill="#3d36bf" stroke="#3d36bf" />
            <path d="m83 55 2-15 31-32Z" fill="#c9c4ff" stroke="#c9c4ff" />
            <path d="m83 55 2-15 10 6Z" fill="#6656e0" stroke="#6656e0" />
            <path
              d="m85 40 31-32-12 44Z"
              fill="url(#ol-wing)"
              stroke="url(#ol-wing)"
            />
          </g>
        </>
      )}
    </svg>
  );
}
export function GoogleG({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}
