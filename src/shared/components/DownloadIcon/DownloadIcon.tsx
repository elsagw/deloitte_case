// The one download icon — used on the grid's photo cards and in the photo
// modal on mobile, so both places always show exactly the same symbol.
// Decorative only (aria-hidden): the button around it carries the name.
export function DownloadIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3v12m0 0-4-4m4 4 4-4M5 19h14"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
