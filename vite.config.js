import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Where the site is served. `SITE_URL` is the public address (used for link
// previews and canonical links); `BASE` is its path, "/" on its own domain.
const SITE_URL = (process.env.SITE_URL || 'https://everest.rhyb.dev/').replace(/\/?$/, '/')
const BASE = (process.env.BASE || '/').replace(/\/?$/, '/')

// One static page per route, so the host serves each address directly and
// shared links get their own preview. Each is the built index.html with the
// page's title, link-preview tags and a modulepreload for its chunk and the
// chunks that one imports.
const PAGES = [
  {
    fileName: 'index.html',
    chunk: 'EverestPage',
    path: '',
    title: 'Everest — Beyond the Clouds',
    description:
      'Explore Mount Everest in 3D from Copernicus elevation data. Climb the South Col route camp by camp, with real sun lighting, the surrounding peaks and the mountain\'s history.',
  },
  {
    fileName: 'downhill/index.html',
    chunk: 'DownhillPage',
    path: 'downhill/',
    title: 'Everest Downhill · Cedar Line',
    description:
      'A 3D skiing and snowboarding game in the browser. Pick skis or a board, ride the gates of a wide beginner run and beat your best time.',
  },
]

function replaceOnce(html, pattern, replacement) {
  if (!pattern.test(html)) throw new Error(`static-pages: ${pattern} not found in index.html`)
  return html.replace(pattern, replacement)
}

// The page chunk and the chunks it imports statically, without the main
// entry, which index.html already loads.
function preloads(bundle, chunk) {
  const files = []
  const visit = (fileName) => {
    const item = bundle[fileName]
    if (!item || item.type !== 'chunk' || item.isEntry || files.includes(fileName)) return
    files.push(fileName)
    item.imports.forEach(visit)
  }
  visit(chunk.fileName)
  return files
}

function staticPages() {
  return {
    name: 'static-pages',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const index = bundle['index.html']
      if (!index) throw new Error('static-pages: index.html is missing')
      const shell = String(index.source)

      // Unknown addresses get the plain shell, which sends them home.
      this.emitFile({ type: 'asset', fileName: '404.html', source: shell })

      for (const page of PAGES) {
        const chunk = Object.values(bundle).find((item) => item.type === 'chunk' && item.name === page.chunk)
        if (!chunk) throw new Error(`static-pages: the ${page.chunk} chunk is missing`)

        const url = new URL(page.path, SITE_URL).href
        let html = replaceOnce(shell, /<title>[^<]*<\/title>/, `<title>${page.title}</title>`)
        html = replaceOnce(html, /(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${page.description}$2`)
        const head = [
          `<link rel="canonical" href="${url}" />`,
          `<meta property="og:type" content="website" />`,
          `<meta property="og:url" content="${url}" />`,
          `<meta property="og:title" content="${page.title}" />`,
          `<meta property="og:description" content="${page.description}" />`,
          `<meta property="og:image" content="${url}og.jpg" />`,
          `<meta property="og:image:width" content="1200" />`,
          `<meta property="og:image:height" content="630" />`,
          `<meta name="twitter:card" content="summary_large_image" />`,
          ...preloads(bundle, chunk).map((file) => `<link rel="modulepreload" crossorigin href="${BASE}${file}" />`),
        ]
        html = replaceOnce(html, /\s*<\/head>/, `\n    ${head.join('\n    ')}\n  </head>`)

        if (page.fileName === 'index.html') index.source = html
        else this.emitFile({ type: 'asset', fileName: page.fileName, source: html })
      }
    },
  }
}

export default defineConfig({
  base: BASE,
  plugins: [react(), staticPages()],
  build: {
    // Three.js is one module of ~650 kB and can't be split further.
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        // Don't use manualChunks for Three.js: Rollup would move React into
        // it. Only rename the chunk the two pages share after its largest
        // part.
        chunkFileNames: (chunk) =>
          chunk.moduleIds.some((id) => id.includes('/node_modules/three/'))
            ? 'assets/three-[hash].js'
            : 'assets/[name]-[hash].js',
      },
    },
  },
})
