export default function GoogleButton({ onClick, disabled, children = "Continue with Google" }) {
  return (
    <button type="button" className="button button-google" onClick={onClick} disabled={disabled}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M23 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.200c-.3 1.400-1.100 2.600-2.300 3.400v2.900h3.700c2.200-2 3.400-5 3.400-8.400z"
        />
        <path
          fill="#34A853"
          d="M12 23.500c3.100 0 5.700-1 7.600-2.800l-3.700-2.900c-1 .7-2.400 1.100-3.900 1.100-3 0-5.500-2-6.400-4.700H1.800v3c1.900 3.700 5.700 6.300 10.200 6.300z"
        />
        <path fill="#FBBC05" d="M5.600 14.200a6.900 6.900 0 0 1 0-4.400v-3H1.800a11.500 11.500 0 0 0 0 10.400z" />
        <path
          fill="#EA4335"
          d="M12 5.100c1.700 0 3.200.6 4.400 1.700l3.300-3.300C17.700 1.600 15.100.5 12 .5 7.500.5 3.700 3.100 1.800 6.800l3.800 3c.9-2.700 3.400-4.700 6.400-4.700z"
        />
      </svg>
      <span>{children}</span>
    </button>
  );
}
