import { useHead, useSeoMeta } from '@unhead/vue'

interface PageHead {
  title: string
  /** Names the problem first. */
  description: string
  path: string
  /** URL of the picture on this site. */
  picture: string
}

/** What search results and shared links show for a page. */
export function usePageHead({ title, description, path, picture }: PageHead) {
  useHead({ link: [{ rel: 'canonical', href: `https://simnian.com${path}` }] })
  useSeoMeta({
    title,
    description,
    ogTitle: title,
    ogDescription: description,
    ogImage: `https://simnian.com${picture}`,
  })
}
