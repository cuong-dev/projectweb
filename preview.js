const http = require('node:http')
const fs = require('node:fs/promises')
const path = require('node:path')
const { createCms } = require('./cms')

const root = path.join(__dirname, 'dist')
const host = process.env.CMS_HOST || '127.0.0.1'
const port = Number(process.env.PORT ?? 4176)
const publicOrigin = process.env.CMS_ORIGIN
if (host !== '127.0.0.1' && (!publicOrigin || new URL(publicOrigin).protocol !== 'https:' || new URL(publicOrigin).origin !== publicOrigin)) {
  throw new Error('CMS_ORIGIN phải là origin HTTPS khi mở máy chủ ra ngoài loopback.')
}
const { handleCms, renderAdmissionBlocks, searchEntries } = createCms({ publicOrigin })
const adminRoot = path.join(__dirname, 'admin')
const adminFiles = { '/admin/': 'index.html', '/admin/admin.js': 'admin.js', '/admin/admin.css': 'admin.css' }
const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.csv': 'text/csv; charset=utf-8',
  '.ics': 'text/calendar; charset=utf-8'
}

const server = http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://127.0.0.1')
    const pathname = decodeURIComponent(url.pathname)
    if (!publicOrigin && !/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(request.headers.host || '')) {
      response.writeHead(421).end()
      return
    }
    if (pathname.startsWith('/api/')) return await handleCms(request, response, pathname)
    if (pathname === '/admin') {
      response.writeHead(308, { Location: '/admin/' }).end()
      return
    }
    const adminFile = Object.hasOwn(adminFiles, pathname) && adminFiles[pathname]
    if (adminFile) {
      const content = await fs.readFile(path.join(adminRoot, adminFile))
      response.writeHead(200, {
        'Content-Type': mimeTypes[path.extname(adminFile)],
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'same-origin',
        'Content-Security-Policy': "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"
      }).end(content)
      return
    }
    let file = path.resolve(root, '.' + pathname)
    const relative = path.relative(root, file)
    if (relative === '..' || relative.startsWith('..' + path.sep) || path.isAbsolute(relative)) {
      response.writeHead(404).end()
      return
    }

    if ((await fs.stat(file)).isDirectory()) {
      if (!url.pathname.endsWith('/')) {
        response.writeHead(308, { Location: url.pathname + '/' + url.search }).end()
        return
      }
      file = path.join(file, 'index.html')
    }

    const content = await fs.readFile(file)
    const isHtml = path.extname(file) === '.html'
    const body = pathname === '/search-index.json' ? JSON.stringify(searchEntries(JSON.parse(content.toString('utf8'))))
      : isHtml ? renderAdmissionBlocks(content.toString('utf8')).replace('<html lang="vi">', '<html lang="vi" data-cms>')
        : content
    response.writeHead(200, {
      'Content-Type': mimeTypes[path.extname(file)] ?? 'application/octet-stream',
      'Cache-Control': 'no-store'
    }).end(body)
  } catch (error) {
    const status = error instanceof URIError ? 400 : 404
    response.writeHead(status).end()
  }
})

server.on('error', error => {
  console.error(error.code === 'EADDRINUSE' ? 'Preview port ' + port + ' is already in use.' : error.message)
  process.exitCode = 1
})

server.listen(port, host, () => {
  console.log('Preview at http://' + host + ':' + server.address().port)
})
