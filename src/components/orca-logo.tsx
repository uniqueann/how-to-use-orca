export interface OrcaLogoProps {
  className?: string;
}

export function OrcaLogo({ className = 'size-6' }: OrcaLogoProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Architectural rounded container */}
      <rect
        x="1.5"
        y="1.5"
        width="29"
        height="29"
        rx="8"
        className="fill-[#F0F9FF] stroke-[#0284C7]/35 dark:fill-[#111217] dark:stroke-[#38BDF8]/35"
        strokeWidth="1.25"
      />
      {/* Geometric Orca dorsal fin & sweeping tail silhouette */}
      <path
        d="M6.4 20.6C7.9 16.1 10.6 13.5 13.7 13.1C14.9 10.1 16.3 7.4 18.4 5.8C17.4 8.7 17.2 11.2 17.6 13.3C20.7 13.8 23.2 15.6 25.1 18.2C21.2 17.8 18.2 18.8 15.4 20.6C12.4 22.5 9.1 22.4 6.4 20.6Z"
        className="fill-[#0284C7] dark:fill-[#38BDF8]"
      />
      {/* Orca eye-patch crescent */}
      <path
        d="M9.7 18.8C10.5 17.2 12.1 16.4 13.7 16.8C12.6 18.2 11.1 19 9.7 18.8Z"
        className="fill-[#F0F9FF] dark:fill-[#09090B]"
      />
      {/* Bioluminescent tail-wake crest */}
      <path
        d="M9.6 24.3C14.1 25.7 19.4 25.1 24.1 22.2C25 21.6 25.7 20.9 26.2 20C25.5 22.5 23.4 24.7 20.2 25.9C16.5 27.2 12.2 26.6 9.6 24.3Z"
        className="fill-[#38BDF8] dark:fill-[#7DD3FC]"
      />
    </svg>
  );
}
