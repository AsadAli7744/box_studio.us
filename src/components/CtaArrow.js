export default function CtaArrow({ className = '' }) {
  return (
    <svg
      className={className}
      aria-hidden="true"
      viewBox="0 0 20 12"
      width="18"
      height="11"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M1 6h16.5M12.5 1.5 18 6l-5.5 4.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
