interface Props {
  slug: string;
  name: string;
  size?: 'sm' | 'md' | 'lg';
  /** True when a locally stored logo exists for this tool. */
  logo?: boolean;
}

/** The tool's logo from our own /logos folder, or a plain monogram in the display face when there is none. No third-party requests. */
export default function ToolAvatar({ slug, name, size = 'md', logo = false }: Props) {
  const sizes = { sm: 'h-8 w-8 text-sm rounded-lg', md: 'h-11 w-11 text-base rounded-xl', lg: 'h-16 w-16 text-2xl rounded-2xl' };
  if (logo) {
    return (
      <span aria-hidden="true" className={`inline-flex shrink-0 overflow-hidden bg-white ring-1 ring-(--rule) ${sizes[size]}`}>
        <img src={`/logos/${slug}.webp`} alt="" width={96} height={96} loading="lazy" decoding="async" draggable={false} className="h-full w-full object-contain" />
      </span>
    );
  }
  const initial = (name.match(/[A-Za-z0-9]/)?.[0] ?? '?').toUpperCase();
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center border border-(--rule-strong) bg-(--paper-3) font-display text-(--text-strong) ${sizes[size]}`}
    >
      {initial}
    </span>
  );
}
