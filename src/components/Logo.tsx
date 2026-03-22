interface LogoProps {
  className?: string;
}

export default function Logo({ className = "" }: LogoProps) {
  return (
    <svg
      viewBox="0 0 260 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="The Mind-Body Journey"
    >
      {/* Abstract mind-body motif: a head silhouette arc flowing into a body curve */}
      <g>
        {/* Head circle (mind) */}
        <circle cx="14" cy="12" r="5.5" stroke="#1B6B6D" strokeWidth="2" fill="none" />
        {/* Connecting arc from head flowing down into body curve */}
        <path
          d="M14 17.5 C14 22, 12 26, 8 30"
          stroke="#1B6B6D"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
        {/* Body curve — torso flowing outward */}
        <path
          d="M14 17.5 C14 22, 17 27, 22 30"
          stroke="#1B6B6D"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
        {/* Subtle arc connecting mind to body — a gentle bridge */}
        <path
          d="M9.5 9 C4 14, 4 24, 10 32"
          stroke="#D4A574"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
          opacity="0.7"
        />
      </g>

      {/* Text */}
      <text
        x="34"
        y="16"
        fontFamily="Lora, serif"
        fontWeight="600"
        fontSize="13"
        fill="#1B6B6D"
      >
        The Mind-Body
      </text>
      <text
        x="34"
        y="32"
        fontFamily="Lora, serif"
        fontWeight="600"
        fontSize="13"
        fill="#2D2D2D"
      >
        Journey
      </text>
    </svg>
  );
}
