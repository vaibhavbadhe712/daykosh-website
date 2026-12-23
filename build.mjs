import { cpSync, readFileSync, writeFileSync, readdirSync, existsSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
const base=path.dirname(fileURLToPath(import.meta.url))
const source=path.join(base,'site')
const dest=path.join(base,'dist')
const sourceOrigin='https://daykosh.mistywaterbuck32.chatgpt.site'
const env=process.env
const origin=env.SITE_URL?.trim() || env.VERCEL_PROJECT_PRODUCTION_URL?.trim()
if(!origin && env.VERCEL==='1') throw Error('Set SITE_URL to your production origin or enable Vercel system environment variables.')
const input=origin || sourceOrigin
const url=new URL(input.includes('://') ? input : 'https://'+input)
if(url.protocol!=='https:'||url.username||url.password||url.pathname!=='/'||url.search||url.hash||url.port || !url.hostname.includes('.')) throw Error('SITE_URL must contain only the HTTPS origin.')
const host=url.origin
const preview=env.VERCEL_ENV==='preview'||env.VERCEL_ENV==='development'
const verification=env.GOOGLE_SITE_VERIFICATION?.trim()
if(verification && !/^[\w-]{12,256}$/.test(verification)) throw Error('Paste only the content value from the Google HTML tag.')
rmSync(dest,{recursive:true,force:true})
cpSync(source,dest,{recursive:true})
for(const file of readdirSync(source)){
 if(!/\.html$|^robots\.txt$|^sitemap\.xml$/.test(file))continue
 let data=readFileSync(path.join(source,file),'utf8').replaceAll(sourceOrigin,host)
 if(preview) data=data.replace('index,follow,max-image-preview:large','noindex,nofollow')
 if(!preview && file==='index.html' && verification) data=data.replace('</head>','  <meta name="google-site-verification" content="'+verification+'">\n</head>')
 writeFileSync(path.join(dest,file),data)
}
const pages=readdirSync(source).filter(f=>f.endsWith('.html')&&f!=='404.html')
const map=readFileSync(path.join(dest,'sitemap.xml'),'utf8')
const titles=new Set()
for(const page of pages){
 const canonical=host+'/'+(page==='index.html'?'':page.slice(0,-5))
 const doc=readFileSync(path.join(dest,page),'utf8')
 if(!map.includes('<loc>'+canonical+'</loc>') || !doc.includes('rel="canonical" href="'+canonical+'"')) throw Error('Check the canonical URL in '+page)
 titles.add(doc.match(/<title>(.*?)<\/title>/)[1])
 for(const [,ref] of doc.matchAll(/(?:href|src)="([^"]+)"/g)){
  if(ref.startsWith('#')||ref.includes(':'))continue
  const localPath=path.join(dest,ref.split('#')[0])
  if(!existsSync(localPath) && !existsSync(localPath+'.html'))throw Error('Broken link in '+page+' to '+ref)
 }
}
if(titles.size!==pages.length||pages.length!==map.split('<loc>').length-1) throw Error('Review page titles or sitemap size.')
console.log('Built '+pages.length+' DayKosh pages for '+host+(preview?' (preview, noindex)':''))
