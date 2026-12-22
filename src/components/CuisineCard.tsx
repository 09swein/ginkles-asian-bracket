import { REGIONS, type Cuisine } from '../data/cuisines'

interface CuisineCardProps {
  cuisine: Cuisine
  selected?: boolean
  fill?: boolean
  onPick?: () => void
}

export function CuisineCard({ cuisine, selected, fill, onPick }: CuisineCardProps) {
  const interactive = Boolean(onPick)
  const regionName = REGIONS.find((region) => region.id === cuisine.region)?.name ?? cuisine.region

  return (
    <button
      type="button"
      onClick={onPick}
      disabled={!interactive}
      className={`group relative w-full overflow-hidden rounded-[1.35rem] text-left transition duration-150 ${
        interactive ? 'cursor-pointer active:scale-[0.985]' : 'cursor-default'
      } ${
        selected
          ? 'ring-2 ring-terra shadow-[0_14px_30px_rgba(196,101,74,0.22)]'
          : 'ring-1 ring-black/5'
      } ${fill ? 'max-md:h-full max-md:min-h-0' : ''} bg-[#1c1917]`}
    >
      <div className={`relative overflow-hidden ${fill ? 'max-md:h-full max-md:min-h-[9.5rem] md:aspect-[4/3]' : 'aspect-[4/5] sm:aspect-[5/4]'}`}>
        <img
          src={cuisine.photo}
          alt={`${cuisine.dish}, the signature dish for ${cuisine.name}`}
          className="dish-photo h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute left-3 top-3 rounded-full bg-[#fffdfb]/92 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-ink">
          Seed {cuisine.seed}
        </div>
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-3.5 pb-3 pt-10 text-white">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/80">
            {regionName} · {cuisine.regionSeed} seed
          </p>
          <h3 className="mt-0.5 font-display text-[1.35rem] leading-none sm:text-[2rem]">
            {cuisine.name}
          </h3>
          <p className="mt-1 text-sm text-white/90">{cuisine.dish}</p>
        </div>
      </div>
    </button>
  )
}
