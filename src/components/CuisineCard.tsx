import type { Cuisine } from '../data/cuisines'

interface CuisineCardProps {
  cuisine: Cuisine
  selected?: boolean
  fill?: boolean
  onPick?: () => void
}

export function CuisineCard({ cuisine, selected, fill, onPick }: CuisineCardProps) {
  const interactive = Boolean(onPick)

  return (
    <button
      type="button"
      onClick={onPick}
      disabled={!interactive}
      className={`group relative w-full overflow-hidden rounded-[22px] text-left transition duration-200 ${
        interactive ? 'cursor-pointer active:scale-[0.985]' : 'cursor-default'
      } ${
        selected
          ? 'ring-2 ring-blue shadow-[0_10px_28px_rgba(0,113,227,0.18)]'
          : 'ring-1 ring-black/6'
      } ${fill ? 'max-md:h-full max-md:min-h-0' : ''} bg-[#1d1d1f]`}
    >
      <div className={`relative overflow-hidden ${fill ? 'max-md:h-full max-md:min-h-[8.5rem] md:aspect-[4/3]' : 'aspect-[4/5] sm:aspect-[5/4]'}`}>
        <img
          src={cuisine.photo}
          alt={`${cuisine.dish}, the signature dish for ${cuisine.name}`}
          className="dish-photo h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent px-4 pb-3.5 pt-12 text-white">
          <h3 className="text-[22px] font-semibold leading-none tracking-[-0.03em] sm:text-[28px]">
            {cuisine.name}
          </h3>
          <p className="mt-1.5 text-[15px] text-white/88">{cuisine.dish}</p>
        </div>
      </div>
    </button>
  )
}
