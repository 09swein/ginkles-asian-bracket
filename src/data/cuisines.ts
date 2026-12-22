export type RegionId = 'japanese' | 'chinese' | 'korean' | 'southeast'

export interface Cuisine {
  id: string
  seed: number
  name: string
  shortName: string
  dish: string
  photo: string
  region: RegionId
  regionSeed: number
}

export interface Region {
  id: RegionId
  name: string
  blurb: string
}

export const REGIONS: Region[] = [
  { id: 'japanese', name: 'Japanese', blurb: 'Sushi, ramen, izakaya & katsu' },
  { id: 'chinese', name: 'Chinese Classics', blurb: 'Dim sum, dumplings & noodles' },
  { id: 'korean', name: 'Korean & Hot Pot', blurb: 'Grill, broth & comfort' },
  { id: 'southeast', name: 'Southeast & Himalayan', blurb: 'Herbs, pho & momos' },
]

export const CUISINES: Cuisine[] = [
  {
    id: 'sushi',
    seed: 1,
    name: 'Sushi',
    shortName: 'Sushi',
    dish: 'Salmon nigiri',
    photo: `${import.meta.env.BASE_URL}dishes/sushi.jpg`,
    region: 'japanese',
    regionSeed: 1,
  },
  {
    id: 'ramen',
    seed: 2,
    name: 'Ramen',
    shortName: 'Ramen',
    dish: 'Tonkotsu ramen',
    photo: `${import.meta.env.BASE_URL}dishes/ramen.jpg`,
    region: 'japanese',
    regionSeed: 2,
  },
  {
    id: 'izakaya',
    seed: 3,
    name: 'Japanese Izakaya',
    shortName: 'Izakaya',
    dish: 'Karaage',
    photo: `${import.meta.env.BASE_URL}dishes/izakaya.jpg`,
    region: 'japanese',
    regionSeed: 3,
  },
  {
    id: 'katsu_curry',
    seed: 4,
    name: 'Japanese Katsu & Curry',
    shortName: 'Katsu Curry',
    dish: 'Crispy tonkatsu curry',
    photo: `${import.meta.env.BASE_URL}dishes/katsu_curry.jpg`,
    region: 'japanese',
    regionSeed: 4,
  },
  {
    id: 'cantonese',
    seed: 5,
    name: 'Cantonese / Dim Sum',
    shortName: 'Cantonese',
    dish: 'Har gow & siu mai',
    photo: `${import.meta.env.BASE_URL}dishes/cantonese.jpg`,
    region: 'chinese',
    regionSeed: 1,
  },
  {
    id: 'shanghainese',
    seed: 6,
    name: 'Shanghainese',
    shortName: 'Shanghainese',
    dish: 'Xiao long bao',
    photo: `${import.meta.env.BASE_URL}dishes/shanghainese.jpg`,
    region: 'chinese',
    regionSeed: 2,
  },
  {
    id: 'taiwanese',
    seed: 7,
    name: 'Taiwanese',
    shortName: 'Taiwanese',
    dish: 'Beef noodle soup',
    photo: `${import.meta.env.BASE_URL}dishes/taiwanese.jpg`,
    region: 'chinese',
    regionSeed: 3,
  },
  {
    id: 'northern_chinese',
    seed: 8,
    name: 'Northern Chinese',
    shortName: 'Northern Chinese',
    dish: 'Pan-fried pork & chive dumplings',
    photo: `${import.meta.env.BASE_URL}dishes/northern_chinese.jpg`,
    region: 'chinese',
    regionSeed: 4,
  },
  {
    id: 'kbbq',
    seed: 9,
    name: 'Korean BBQ',
    shortName: 'Korean BBQ',
    dish: 'Marinated galbi',
    photo: `${import.meta.env.BASE_URL}dishes/kbbq.jpg`,
    region: 'korean',
    regionSeed: 1,
  },
  {
    id: 'hotpot',
    seed: 10,
    name: 'Chinese Hot Pot',
    shortName: 'Hot Pot',
    dish: 'Spicy broth, ribeye & noodles',
    photo: `${import.meta.env.BASE_URL}dishes/hotpot.jpg`,
    region: 'korean',
    regionSeed: 2,
  },
  {
    id: 'korean_comfort',
    seed: 11,
    name: 'Korean Comfort',
    shortName: 'Korean Comfort',
    dish: 'Bibimbap',
    photo: `${import.meta.env.BASE_URL}dishes/korean_comfort.jpg`,
    region: 'korean',
    regionSeed: 3,
  },
  {
    id: 'uyghur',
    seed: 12,
    name: 'Uyghur',
    shortName: 'Uyghur',
    dish: 'Hand-pulled lagman',
    photo: `${import.meta.env.BASE_URL}dishes/uyghur.jpg`,
    region: 'korean',
    regionSeed: 4,
  },
  {
    id: 'thai',
    seed: 13,
    name: 'Thai',
    shortName: 'Thai',
    dish: 'Khao soi',
    photo: `${import.meta.env.BASE_URL}dishes/thai.jpg`,
    region: 'southeast',
    regionSeed: 1,
  },
  {
    id: 'vietnamese',
    seed: 14,
    name: 'Vietnamese',
    shortName: 'Vietnamese',
    dish: 'Pho',
    photo: `${import.meta.env.BASE_URL}dishes/vietnamese.jpg`,
    region: 'southeast',
    regionSeed: 2,
  },
  {
    id: 'hakka',
    seed: 15,
    name: 'Hakka (Indo-Chinese)',
    shortName: 'Hakka',
    dish: 'Chilli chicken',
    photo: `${import.meta.env.BASE_URL}dishes/hakka.jpg`,
    region: 'southeast',
    regionSeed: 3,
  },
  {
    id: 'tibetan_nepalese',
    seed: 16,
    name: 'Tibetan / Nepalese',
    shortName: 'Tibetan / Nepalese',
    dish: 'Steamed momos',
    photo: `${import.meta.env.BASE_URL}dishes/tibetan_nepalese.jpg`,
    region: 'southeast',
    regionSeed: 4,
  },
]

export const CUISINE_BY_ID: Record<string, Cuisine> = Object.fromEntries(
  CUISINES.map((cuisine) => [cuisine.id, cuisine]),
)

export function cuisineByRegionSeed(region: RegionId, regionSeed: number): Cuisine {
  const cuisine = CUISINES.find(
    (item) => item.region === region && item.regionSeed === regionSeed,
  )
  if (!cuisine) {
    throw new Error(`Missing cuisine for ${region} seed ${regionSeed}`)
  }
  return cuisine
}
