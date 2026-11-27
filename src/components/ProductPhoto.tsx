import { Camera } from "lucide-react";
import Image from "next/image";

interface Props {
  /** A real photograph. Without one, a plain "Photo coming soon" tile is shown; nothing is ever drawn. */
  image?: string;
  label: string;
  className?: string;
}

export function ProductPhoto({ image, label, className = "" }: Props) {
  if (image) return <Image src={image} alt={label} width={1000} height={1000} sizes="(min-width: 1024px) 50vw, 100vw" className={`object-contain ${className}`} />;
  return (
    <span role={label ? "img" : undefined} aria-label={label ? `${label}: photo coming soon` : undefined} aria-hidden={label ? undefined : true} className={`flex flex-col items-center justify-center gap-1 overflow-hidden bg-paper text-center text-stone ${className}`}>
      <Camera size={20} strokeWidth={1.5} aria-hidden />
      <span className="px-1 text-[9px] font-semibold uppercase tracking-widest">Photo coming soon</span>
    </span>
  );
}
