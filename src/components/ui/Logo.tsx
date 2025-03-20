
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
}

const Logo = ({ className }: LogoProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 600 600"
      fill="none"
      stroke="currentColor"
      strokeWidth="12"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("text-primary", className)}
    >
      {/* Decagon outline */}
      <path d="M300 50 L437 91 L537 196 L575 337 L537 478 L437 583 L300 624 L163 583 L63 478 L25 337 L63 196 L163 91 Z" />
      
      {/* Internal lines */}
      <path d="M300 50 L300 300" />
      <path d="M300 300 L437 91" />
      <path d="M300 300 L537 196" />
      <path d="M300 300 L575 337" />
      <path d="M300 300 L537 478" />
      <path d="M300 300 L437 583" />
      <path d="M300 300 L300 624" />
      <path d="M300 300 L163 583" />
      <path d="M300 300 L63 478" />
      <path d="M300 300 L25 337" />
      <path d="M300 300 L63 196" />
      <path d="M300 300 L163 91" />
      
      {/* Cross connections */}
      <path d="M437 91 L163 91" />
      <path d="M537 196 L63 196" />
      <path d="M575 337 L25 337" />
      <path d="M537 478 L63 478" />
      <path d="M437 583 L163 583" />
    </svg>
  );
};

export default Logo;
