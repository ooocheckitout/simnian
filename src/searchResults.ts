// The HTML files hold the search texts. The app reads them for moves between pages without a reload.
const pages = import.meta.glob<string>(['/index.html', '/*/index.html', '!/dist/**'], {
  eager: true,
  query: '?raw',
  import: 'default',
})

/** Title and description from the HTML file of a guide, or of the start page. */
export function searchResult(assemblyId?: string) {
  const html = pages[assemblyId ? `/${assemblyId}/index.html` : '/index.html'] ?? ''
  const page = new DOMParser().parseFromString(html, 'text/html')
  const description = page.querySelector<HTMLMetaElement>('meta[name="description"]')
  return { title: page.title, description: description?.content ?? '' }
}
