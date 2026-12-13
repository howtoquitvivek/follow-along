interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-12 w-12',
};

export function BrandLogo({ size = 'md' }: BrandLogoProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`${SIZE_CLASSES[size]} shrink-0 rounded-lg overflow-hidden`}
    >
      <rect x="0" y="0" width="64" height="64" fill="#F7F8FA" />
      {/* Warm sun */}
      <circle cx="32" cy="36" r="13.5" fill="#E8D8C8" />
      {/* Small 4-point star */}
      <path
        d="M48 14L49.3 18.2L53.5 19.5L49.3 20.8L48 25L46.7 20.8L42.5 19.5L46.7 18.2L48 14Z"
        fill="#587A9B"
      />
      {/* Back light dusty-blue hill */}
      <path
        d="M0 44C12 33 26 35 38 44C47 50 56 47 64 43V64H0V44Z"
        fill="#A9BED0"
      />
      {/* Front primary dusty-blue horizon */}
      <path
        d="M0 48C12 50 24 41 37 35C47 30.5 56 34 64 40V64H0V48Z"
        fill="#263D5A"
      />
    </svg>
  );
}
