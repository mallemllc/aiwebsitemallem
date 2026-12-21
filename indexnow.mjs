// Production-only IndexNow submissions. Run "npm run build && node indexnow.mjs"
// for an offline dry run. The ownership file is public by design.
import {readFileSync, readdirSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {setTimeout as wait} from 'node:timers/promises'

const host = 'mallemreseau.com'
const origin = 'https://' + host
const read = path => readFileSync(path, 'utf8')
const requireMatch = (test, message) => { if (!test) throw new Error(message) }

// Exclude the shared navigation, search bundle hash and Cloudflare email markup.
export function content(html, url) {
  const title = html.match(/<title>[^<]+<\/title>/)?.[0]
  const description = html.match(/<meta name="description" content="[^"]+">/)?.[0]
  const body = html.match(/<main id="main">([\s\S]+?)<section id="contact"/)?.[1]
  requireMatch(title && description && body && html.includes('<link rel="canonical" href="'+url+'">'), 'Unexpected page: '+url)
  requireMatch(!/<meta[^>]+name=["'](?:robots|bingbot)["'][^>]+noindex/i.test(html), 'Noindex: '+url)
  return title + description + body.replace(/>\s+</g, '><')
}

export function snapshot(dir) {
  const xml = read(join(dir,'sitemap.xml'))
  const pages = new Map()
  for (const [,url] of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const path = new URL(url).pathname
    requireMatch(url === origin + path && /^\/(?:[a-z0-9-]+\/)*$/.test(path), 'Unexpected sitemap URL: '+url)
    const html = read(join(dir,path,'index.html'))
    pages.set(url,content(html,url))
  }
  requireMatch(pages.size > 0, 'Empty sitemap')
  return {xml, pages}
}

export function changed(current, previous, bootstrap = !previous) {
  // Bootstrap with the two updated blog listings. Individual SQL posts were
  // already submitted to Bing. Later runs compare all public pages.
  return [...current.pages].filter(([url,text]) =>
    (previous && previous.pages.get(url) !== text) ||
    (bootstrap && [origin+'/blog/',origin+'/es/blog/'].includes(url))
  ).map(([url]) => url)
}

async function get(url) {
  const response = await fetch(url, {redirect:'error', signal:AbortSignal.timeout(15000)})
  requireMatch(response.status === 200 && !/noindex/i.test(response.headers.get('x-robots-tag') || ''), 'Not ready: '+url)
  return response.text()
}

export async function verify(site, urls, keyLocation, key, load=get) {
  requireMatch((await load(keyLocation)).trim() === key, 'Waiting for the ownership file')
  requireMatch((await load(origin+'/sitemap.xml')).trim() === site.xml.trim(), 'Waiting for the sitemap')
  for(let i=0;i<urls.length;i+=5) {
    await Promise.all(urls.slice(i,i+5).map(async url=>{
      requireMatch(content(await load(url),url) === site.pages.get(url), 'Waiting for '+url)
    }))
  }
}

export async function notify(urls, key, keyLocation, send=fetch) {
  requireMatch(urls.length && urls.length <= 10000 && urls.every(url=>url.startsWith(origin+'/')), 'Invalid submission batch')
  const response = await send('https://api.indexnow.org/indexnow', {
    method:'POST', redirect:'error', signal:AbortSignal.timeout(30000),
    headers:{'Content-Type':'application/json; charset=utf-8'},
    body:JSON.stringify({host,key,keyLocation,urlList:urls})
  })
  requireMatch([200,202].includes(response.status), 'IndexNow returned HTTP '+response.status)
  console.log('IndexNow HTTP '+response.status+' for '+urls.length+' URLs. '+
    (response.status === 202 ? 'Ownership validation pending.' : 'Submission received.'))
}

async function main() {
  const site = snapshot('dist')
  const previous = process.env.BASE_SHA ? snapshot(join(process.env.RUNNER_TEMP,'previous/dist')) : null
  const urls = changed(site,previous,!previous || process.env.BOOTSTRAP === 'true')
  console.log('Public URLs selected:',urls.length, ...urls)
  if (!urls.length || !process.argv.includes('--submit')) return
  const env = process.env
  requireMatch(env.GITHUB_ACTIONS==='true' && env.GITHUB_REPOSITORY==='mallemllc/aiwebsitemallem' &&
    env.GITHUB_REF==='refs/heads/main' && ['push','workflow_dispatch'].includes(env.GITHUB_EVENT_NAME), 'Production workflow only')
  const files = readdirSync('dist').filter(name=>/^[0-9a-f]{32}\.txt$/.test(name))
  requireMatch(files.length === 1, 'Expected one public IndexNow key file')
  const key = files[0].slice(0,-4)
  const keyLocation = origin+'/'+files[0]
  for(let attempt=1; ; attempt++) {
    try { await verify(site,urls,keyLocation,key); break }
    catch(error) {
      if(attempt >= 24) throw error
      console.log('Waiting for production deployment:',error.message)
      await wait(15000)
    }
  }
  await notify(urls,key,keyLocation)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main()
