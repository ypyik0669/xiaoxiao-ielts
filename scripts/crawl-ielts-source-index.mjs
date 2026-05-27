import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

const DEFAULT_SOURCES = [
  'https://liuxue.koolearn.com/ielts/mock/',
  'https://ieltsonlinetests.com/zh-hans/18886636.html',
  'https://www.ieltscb.com/paper/list?cid=1',
]

const args = new Map(process.argv.slice(2).map((arg) => {
  const [key, ...value] = arg.split('=')
  return [key, value.join('=') || 'true']
}))

const sources = (args.get('--url') ? [args.get('--url')] : DEFAULT_SOURCES).filter(Boolean)
const outputPath = resolve(args.get('--out') ?? 'content/source-index/ielts-source-index.json')

const manifest = {
  generatedAt: new Date().toISOString(),
  policy: 'index-only: do not download, store, or redistribute third-party IELTS passages, audio, PDFs, transcripts, answers, or paid/unlocked content without written permission.',
  sources: [],
}

for (const source of sources) {
  manifest.sources.push(await indexSource(source))
}

await mkdir(dirname(outputPath), { recursive: true })
await writeFile(outputPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8')
console.log(`Wrote ${outputPath}`)

async function indexSource(url) {
  try {
    const response = await fetch(url, {
      headers: {
        'user-agent': 'IELTS BandBoost source-indexer/1.0 (+index only; no content mirroring)',
      },
    })
    const html = await response.text()
    const title = textContent(matchFirst(html, /<title[^>]*>([\s\S]*?)<\/title>/i))
    const headings = [...html.matchAll(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi)]
      .map(match => textContent(match[1]))
      .filter(Boolean)
      .slice(0, 20)
    const links = [...html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)]
      .map(match => ({
        text: truncate(textContent(match[2]), 90),
        url: absolutize(match[1], url),
      }))
      .filter(link => link.text && link.url)
      .slice(0, 120)

    return {
      url,
      fetched: response.ok,
      status: response.status,
      title,
      headings,
      links,
      licenseUse: classifyLicenseUse(url, html),
    }
  } catch (error) {
    return {
      url,
      fetched: false,
      status: null,
      title: '',
      headings: [],
      links: [],
      licenseUse: `Fetch failed: ${error instanceof Error ? error.message : String(error)}`,
    }
  }
}

function classifyLicenseUse(url, html) {
  const lower = html.toLowerCase()
  if (lower.includes('copyright') || lower.includes('版权') || lower.includes('cambridge')) {
    return 'Index only. Copyright or Cambridge-source signals found; do not copy materials without written permission.'
  }
  if (url.includes('ieltsonlinetests.com') || url.includes('ieltscb.com') || url.includes('koolearn.com')) {
    return 'Index only. No redistribution license detected from the source page.'
  }
  return 'Index only until a redistribution license is recorded.'
}

function matchFirst(value, pattern) {
  return pattern.exec(value)?.[1] ?? ''
}

function textContent(html) {
  return decodeHtml(html.replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim())
}

function decodeHtml(value) {
  return value
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
}

function truncate(value, maxLength) {
  return value.length > maxLength ? `${value.slice(0, maxLength - 1)}...` : value
}

function absolutize(href, baseUrl) {
  try {
    if (href.startsWith('javascript:') || href.startsWith('mailto:') || href.startsWith('#')) return ''
    return new URL(href, baseUrl).toString()
  } catch {
    return ''
  }
}
