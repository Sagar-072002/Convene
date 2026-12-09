import Image from "next/image";

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  size: number;
}

/** Locally stored uploads are served as-is, so Next's image optimizer is skipped. */
export function SafeImage({ src, alt, className, size }: SafeImageProps) {
  return <Image src={src} alt={alt} width={size} height={size} unoptimized className={className} />;
}
