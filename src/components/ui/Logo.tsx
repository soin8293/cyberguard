
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
}

const Logo = ({ className }: LogoProps) => {
  return (
    <img
      src="/lovable-uploads/3e9e6d7a-772c-4deb-9c99-f0a330c61e87.png"
      alt="CyberSec Logo"
      className={cn("text-primary", className)}
    />
  );
};

export default Logo;
