import { useHead, useSeoMeta } from '@unhead/vue'

interface PageHead {
  title: string
  description: string
  path: string
  picture: string
}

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
