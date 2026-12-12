export { Check } from "lucide-react";

// Marque provisoire (la charte précise qu'aucun logo n'est encore fourni) :
// deux vagues et un point — le quai et le signal. À remplacer par le logo
// officiel dès qu'il existe.
export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#004C93" />
      <circle cx="16" cy="10.5" r="3.2" fill="#009BD1" />
      <path d="M5 18.5c3 0 3-2.4 5.5-2.4s2.5 2.4 5.5 2.4 3-2.4 5.5-2.4 2.5 2.4 5.5 2.4" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M5 24c3 0 3-2.4 5.5-2.4S13 24 16 24s3-2.4 5.5-2.4S24 24 27 24" stroke="#9FD6F2" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
