import Image from "next/image";

export function Wordmark({ className = "", height = 28 }: { className?: string; height?: number }) {
  const width = Math.round(height * (900 / 352));

  return (
    <Image
      src="/sage-academy-logo.png"
      alt="Sage Academy"
      width={width}
      height={height}
      priority
      className={className}
    />
  );
}
