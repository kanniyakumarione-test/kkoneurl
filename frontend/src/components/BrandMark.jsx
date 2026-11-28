const BrandMark = ({ size = 32, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect width="64" height="64" rx="16" fill="#0E0E12" />
    <rect x="1" y="1" width="62" height="62" rx="15" stroke="url(#kkBorderGrad)" strokeOpacity="0.4" strokeWidth="2" />
    <path
      d="M24 34L19.5 38.5C16.4624 41.5376 16.4624 46.4624 19.5 49.5C22.5376 52.5376 27.4624 52.5376 30.5 49.5L36 44"
      transform="translate(4 -6)"
      stroke="url(#kkBrandGrad)"
      strokeWidth="4.5"
      strokeLinecap="round"
    />
    <path
      d="M40 30L44.5 25.5C47.5376 22.4624 47.5376 17.5376 44.5 14.5C41.4624 11.4624 36.5376 11.4624 33.5 14.5L28 20"
      transform="translate(-4 6)"
      stroke="#F4F4F6"
      strokeWidth="4.5"
      strokeLinecap="round"
    />
    <circle cx="32" cy="32" r="3" fill="#34D399" />
    <defs>
      <linearGradient id="kkBrandGrad" x1="16" y1="50" x2="48" y2="14" gradientUnits="userSpaceOnUse">
        <stop stopColor="#10B981" />
        <stop offset="1" stopColor="#38BDF8" />
      </linearGradient>
      <linearGradient id="kkBorderGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
        <stop stopColor="#34D399" />
        <stop offset="1" stopColor="#38BDF8" />
      </linearGradient>
    </defs>
  </svg>
);

export default BrandMark;

