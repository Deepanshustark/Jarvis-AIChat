export default function Logo() {
  return (
    <div className="flex items-center gap-2">
      <svg
        width="40"
        height="40"
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle
          cx="50"
          cy="50"
          r="46"
          stroke="url(#grad)"
          strokeWidth="6"
        />

        <path
          d="M50 20 L50 80"
          stroke="white"
          strokeWidth="3"
          opacity="0.7"
        />
        <path
          d="M20 50 L80 50"
          stroke="white"
          strokeWidth="3"
          opacity="0.7"
        />

        <path
          d="M50 35 L65 50 L50 65 L35 50 Z"
          stroke="white"
          strokeWidth="3"
          fill="none"
        />

        <defs>
          <linearGradient id="grad" x1="0" y1="0" x2="100" y2="100">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}