import type { ReactNode } from "react";

interface M3ExpressiveShapeProps {
  colorClass: string;
  sizeClass?: string;
  children: ReactNode;
}

/**
 * Material 3 Expressive 12-lobed scalloped cookie badge container
 * matching the Budgetin Aja quick-action icon surfaces.
 */
export function M3ExpressiveShape({
  colorClass,
  sizeClass = "h-12 w-12",
  children,
}: M3ExpressiveShapeProps) {
  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center ${sizeClass}`}
    >
      <svg
        viewBox="0 0 100 100"
        aria-hidden="true"
        className={`absolute inset-0 h-full w-full ${colorClass}`}
      >
        <path
          fill="currentColor"
          d="M50,3 C55.8,3 58.6,8.2 63.9,9.6 C69.3,11 74.5,7.4 78.7,11.3 C82.9,15.2 81.4,21.1 85.1,25.6 C88.8,30.1 94.8,30.5 96.3,36 C97.8,41.5 93.2,45.8 93.2,51.5 C93.2,57.2 97.8,61.5 96.3,67 C94.8,72.5 88.8,72.9 85.1,77.4 C81.4,81.9 82.9,87.8 78.7,91.7 C74.5,95.6 69.3,92 63.9,93.4 C58.6,94.8 55.8,97 50,97 C44.2,97 41.4,94.8 36.1,93.4 C30.7,92 25.5,95.6 21.3,91.7 C17.1,87.8 18.6,81.9 14.9,77.4 C11.2,72.9 5.2,72.5 3.7,67 C2.2,61.5 6.8,57.2 6.8,51.5 C6.8,45.8 2.2,41.5 3.7,36 C5.2,30.5 11.2,30.1 14.9,25.6 C18.6,21.1 17.1,15.2 21.3,11.3 C25.5,7.4 30.7,11 36.1,9.6 C41.4,8.2 44.2,3 50,3 Z"
        />
      </svg>
      <span className="relative z-10 text-white">{children}</span>
    </div>
  );
}
