import { monogramLetter } from '../lib/scene';

interface Props {
  slug: string;
  name: string;
  size?: 'sm' | 'md' | 'lg';
  /** True when a locally stored logo exists for this tool. */
  logo?: boolean;
}

const SIZES = { sm: 'logo-tile-row', md: 'logo-tile-md', lg: 'logo-tile-lg' };

/**
 * The tool's logo as a tile, from our own /logos folder, or its first letter when there is none. No third-party
 * requests. Stored logos are solid squares (scripts/fetch-logos.mjs gives a see-through icon its ground), so the
 * file fills the tile. Styles: src/styles/tiles.css.
 */
export default function ToolAvatar({ slug, name, size = 'md', logo = false }: Props) {
  return (
    <span aria-hidden="true" className={`logo-tile ${SIZES[size]}${logo ? '' : ' logo-tile-dark'}`}>
      {logo ? (
        <img src={`/logos/${slug}.webp`} alt="" width={96} height={96} loading="lazy" decoding="async" draggable={false} />
      ) : (
        <span className="logo-tile-letter">{monogramLetter(name)}</span>
      )}
    </span>
  );
}
