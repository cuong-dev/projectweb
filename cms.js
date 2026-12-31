const fs = require('node:fs')
const path = require('node:path')
const { DatabaseSync } = require('node:sqlite')
const { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } = require('node:crypto')
const { promisify } = require('node:util')
const { admissionDefaults, regions, contentBlock, admissionSearchEntries } = require('./admissions')

const deriveKey = promisify(scrypt)
const digest = value => createHash('sha256').update(value).digest('hex')
const token = () => randomBytes(32).toString('hex')
const day = 24 * 60 * 60
const categories = ['lop-10', 'dai-hoc']
const sourceStatuses = ['official', 'draft', 'unpublished', 'unverified']
const needs = ['Chọn ngành', 'Chọn gói ôn', 'Nguyện vọng', 'Khác']
const localDemoUsername = 'admin'

function openDatabase() {
  const databasePath = process.env.CMS_DB || path.join(__dirname, '.cms-data', 'content.sqlite')
  fs.mkdirSync(path.dirname(databasePath), { recursive: true })
  const db = new DatabaseSync(databasePath)
  db.exec(`
    PRAGMA busy_timeout = 5000;
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS admin (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      email TEXT NOT NULL, salt TEXT NOT NULL, password_hash TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS setup (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      hash TEXT NOT NULL, expires INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      hash TEXT PRIMARY KEY, expires INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, category TEXT NOT NULL,
      summary TEXT NOT NULL, body TEXT NOT NULL, sourceTitle TEXT NOT NULL, sourceUrl TEXT NOT NULL,
      audience TEXT NOT NULL DEFAULT '', nextStep TEXT NOT NULL DEFAULT '', deadline TEXT NOT NULL DEFAULT '',
      sourceStatus TEXT NOT NULL, status TEXT NOT NULL,
      updatedAt TEXT NOT NULL, publishedAt TEXT
    );
    CREATE TABLE IF NOT EXISTS admissions (
      kind TEXT NOT NULL, id TEXT NOT NULL, revision INTEGER NOT NULL,
      draft TEXT, published TEXT, PRIMARY KEY (kind, id)
    );
    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, phone TEXT NOT NULL, grade TEXT NOT NULL,
      province TEXT NOT NULL, need TEXT NOT NULL, topic TEXT NOT NULL, handled INTEGER NOT NULL DEFAULT 0, createdAt TEXT NOT NULL
    );
  `)
  db.exec('BEGIN IMMEDIATE')
  try {
    const columns = new Set(db.prepare('PRAGMA table_info(posts)').all().map(column => column.name))
    for (const name of ['audience', 'nextStep', 'deadline']) {
      if (!columns.has(name)) db.exec(`ALTER TABLE posts ADD COLUMN ${name} TEXT NOT NULL DEFAULT ''`)
    }
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    db.close()
    throw error
  }
  return db
}

function send(response, status, body) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  }).end(JSON.stringify(body))
}

function errorResponse(status, message) {
  return Object.assign(new Error(message), { status })
}

async function readJson(request) {
  if (request.headers['content-type'] !== 'application/json') {
    throw errorResponse(415, 'Chỉ chấp nhận dữ liệu JSON.')
  }
  const chunks = []
  let size = 0
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    size += chunk.length
    if (size > 96_000) {
      request.resume()
      throw errorResponse(413, 'Nội dung vượt quá giới hạn.')
    }
    chunks.push(chunk)
  }
  try {
    const result = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    if (!result || typeof result !== 'object' || Array.isArray(result)) throw new Error()
    return result
  } catch {
    throw errorResponse(400, 'Dữ liệu gửi lên không hợp lệ.')
  }
}

function validatePost(input) {
  const title = String(input.title ?? '').trim()
  const category = input.category
  const summary = String(input.summary ?? '').trim()
  const body = String(input.body ?? '').trim()
  const sourceTitle = String(input.sourceTitle ?? '').trim()
  const sourceUrl = String(input.sourceUrl ?? '').trim()
  const sourceStatus = input.sourceStatus
  const status = input.status
  const audience = String(input.audience ?? '').trim()
  const nextStep = String(input.nextStep ?? '').trim()
  const deadline = String(input.deadline ?? '').trim()
  if (!title || title.length > 160 || summary.length > 320 || body.length > 15_000
      || audience.length > 240 || nextStep.length > 500
      || sourceTitle.length > 200 || sourceUrl.length > 2_000 || !categories.includes(category)
      || !sourceStatuses.includes(sourceStatus) || !['draft', 'published', 'archived'].includes(status)) {
    throw errorResponse(400, 'Kiểm tra tiêu đề, chuyên mục, trạng thái và độ dài nội dung.')
  }
  if (sourceUrl) {
    const url = URL.parse(sourceUrl)
    if (!url || url.protocol !== 'https:' || url.username || url.password) {
      throw errorResponse(400, 'Liên kết nguồn phải là địa chỉ HTTPS hợp lệ.')
    }
  }
  if (status === 'published' && (!summary || !body)) {
    throw errorResponse(400, 'Thêm tóm tắt và nội dung trước khi xuất bản.')
  }
  if (status === 'published' && sourceStatus !== 'unverified' && (!sourceTitle || !sourceUrl)) {
    throw errorResponse(400, 'Thêm tên và liên kết văn bản nguồn trước khi xuất bản với trạng thái này.')
  }
  if (deadline && !validDate(deadline)) throw errorResponse(400, 'Hạn cần thực hiện không hợp lệ.')
  return [title, category, summary, body, sourceTitle, sourceUrl, sourceStatus, audience, nextStep, deadline, status]
}

function validateLead(input) {
  const clean = (value, max) => typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : ''
  const name = clean(input.name, 80)
  const phone = clean(input.phone, 20).replace(/\D/g, '').replace(/^84(?=\d{9}$)/, '0')
  const grade = clean(input.grade, 12)
  const province = clean(input.province, 40)
  if (!name || !grade || !province || !needs.includes(input.need)) throw errorResponse(400, 'Bố mẹ điền giúp mình đủ các ô.')
  if (!/^0\d{9}$/.test(phone)) throw errorResponse(400, 'Bố mẹ kiểm tra lại số điện thoại, gồm 10 chữ số.')
  if (input.consent !== true) throw errorResponse(400, 'Bố mẹ đánh dấu đồng ý để mình được liên hệ.')
  return [name, phone, grade, province, input.need, clean(input.topic, 120)]
}

function validDate(date) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date)) &&
    new Date(date).toISOString().slice(0, 10) === date
}

function validateAdmission(kind, input, id) {
  const clean = (value, max) => {
    if (typeof value !== 'string' || value.length > max) throw errorResponse(400, 'Kiểm tra độ dài các trường thông tin.')
    return value.trim()
  }
  const title = clean(input.title, 160)
  const description = clean(input.description, 600)
  const order = Number(input.order)
  const status = input.sourceStatus
  const source = {
    status, title: clean(input.sourceTitle, 200), url: clean(input.sourceUrl, 2_000), date: clean(input.sourceDate, 10)
  }
  if (!title || !Number.isInteger(order) || order < 1 || order > 999 || !sourceStatuses.includes(status)) {
    throw errorResponse(400, 'Nhập tên, thứ tự từ 1 đến 999 và chọn trạng thái nguồn.')
  }
  if (source.url) {
    const url = URL.parse(source.url)
    if (!url || url.protocol !== 'https:' || url.username || url.password) {
      throw errorResponse(400, 'Liên kết nguồn phải là địa chỉ HTTPS hợp lệ.')
    }
  }
  if (source.date && !validDate(source.date)) {
    throw errorResponse(400, 'Ngày văn bản nguồn không hợp lệ.')
  }
  if (input.action === 'publish' && status !== 'unverified' && (!source.title || !source.url)) {
    throw errorResponse(400, 'Thêm tên và liên kết văn bản nguồn trước khi xuất bản với trạng thái này.')
  }
  const record = { id, title, order, description, source }
  if (kind === 'schools') {
    const code = clean(input.code, 12).toUpperCase()
    if (!/^[A-Z0-9]+$/.test(code) || !regions.includes(input.region)) {
      throw errorResponse(400, 'Nhập mã trường và chọn khu vực hợp lệ.')
    }
    return { ...record, code, region: input.region, methods: clean(input.methods ?? '', 260), quota: clean(input.quota ?? '', 120) }
  }
  const date = clean(input.date, 130)
  if (!date) throw errorResponse(400, 'Nhập ngày hoặc khoảng thời gian của mốc.')
  const milestoneAt = clean(input.milestoneAt ?? '', 16)
  if (milestoneAt && (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(milestoneAt) ||
      !Number.isFinite(Date.parse(milestoneAt + 'Z')) || new Date(milestoneAt + 'Z').toISOString().slice(0, 16) !== milestoneAt)) {
    throw errorResponse(400, 'Mốc đánh dấu cần có ngày và giờ hợp lệ.')
  }
  return { ...record, date, milestoneAt, homepage: input.homepage === true }
}

function createCms({ publicOrigin } = {}) {
  const db = openDatabase()
  let windowEnd = 0
  let attempts = 0
  let leadWindowEnd = 0
  let leadCount = 0
  const now = () => Math.floor(Date.now() / 1000)
  const getAdmin = db.prepare('SELECT email, salt, password_hash FROM admin WHERE id = 1')
  const getSession = db.prepare('SELECT 1 FROM sessions WHERE hash = ? AND expires > ?')
  const getPost = db.prepare('SELECT * FROM posts WHERE id = ?')
  const insertPost = db.prepare(`
    INSERT INTO posts (title, category, summary, body, sourceTitle, sourceUrl, sourceStatus, audience, nextStep, deadline, status, updatedAt, publishedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  const updatePost = db.prepare(`
    UPDATE posts SET title = ?, category = ?, summary = ?, body = ?, sourceTitle = ?, sourceUrl = ?,
      sourceStatus = ?, audience = ?, nextStep = ?, deadline = ?, status = ?, updatedAt = ?, publishedAt = ? WHERE id = ? AND updatedAt = ?
  `)
  const getAdmissions = db.prepare('SELECT * FROM admissions WHERE kind = ?')
  const getAdmission = db.prepare('SELECT * FROM admissions WHERE kind = ? AND id = ?')
  const saveAdmission = db.prepare(`
    INSERT INTO admissions (kind, id, revision, draft, published) VALUES (?, ?, ?, ?, ?)
    ON CONFLICT (kind, id) DO UPDATE SET revision = excluded.revision, draft = excluded.draft, published = excluded.published
  `)
  function listAdmissions(kind) {
    const defaults = new Map(admissionDefaults[kind].map(record => [record.id, record]))
    const items = new Map(admissionDefaults[kind].map(record => [
      record.id, { id: record.id, revision: 0, published: record, draft: null }
    ]))
    for (const row of getAdmissions.all(kind)) {
      items.set(row.id, {
        id: row.id,
        revision: row.revision,
        published: row.published ? JSON.parse(row.published) : defaults.get(row.id) || null,
        draft: row.draft ? JSON.parse(row.draft) : null
      })
    }
    return [...items.values()].sort((a, b) => (a.published || a.draft).order - (b.published || b.draft).order || a.id.localeCompare(b.id))
  }

  function renderAdmissionBlocks(html) {
    return html.replace(/<!-- admission:(schools|schedule|timeline) -->[\s\S]*?<!-- \/admission:\1 -->/g, (_, key) => {
      const kind = key === 'timeline' ? 'schedule' : key
      return contentBlock(key, listAdmissions(kind).flatMap(item => item.published ? [item.published] : []))
    })
  }
  function searchEntries(staticEntries) {
    const published = kind => listAdmissions(kind).flatMap(item => item.published ? [item.published] : [])
    const news = db.prepare("SELECT id, title, summary FROM posts WHERE status = 'published' ORDER BY publishedAt DESC").all()
    return [
      ...staticEntries.filter(entry => !entry.live),
      ...admissionSearchEntries(published('schools'), published('schedule')),
      ...news.map(post => ({ href: '/tin-tuc/#bai-' + post.id, title: post.title, category: 'Điểm tin', keywords: post.summary }))
    ]
  }
  const secureCookie = publicOrigin?.startsWith('https:')
  const cookieName = secureCookie ? '__Host-hd_session' : 'hd_session'
  const setSessionCookie = (response, value, maxAge) => {
    response.setHeader('Set-Cookie', `${cookieName}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secureCookie ? '; Secure' : ''}`)
  }

  function limitLogin() {
    const time = now()
    if (time >= windowEnd) {
      windowEnd = time + 300
      attempts = 0
    }
    if (attempts >= 12) throw errorResponse(429, 'Quá nhiều lần thử. Hãy thử lại sau vài phút.')
    attempts++
  }

  async function handleCms(request, response, pathname) {
    try {
      const method = request.method
      const localOrigin = 'http://' + request.headers.host
      if (method !== 'GET' && (request.headers.origin !== (publicOrigin || localOrigin)
          || request.headers['sec-fetch-site'] === 'cross-site')) {
        throw errorResponse(403, 'Yêu cầu phải được gửi từ website này.')
      }
      const cookie = request.headers.cookie?.split(';').map(value => value.trim()).find(value => value.startsWith(cookieName + '='))
      const rawSession = cookie?.slice(cookieName.length + 1)
      const sessionHash = rawSession && /^[a-f0-9]{64}$/.test(rawSession) ? digest(rawSession) : ''
      const authenticated = sessionHash && getSession.get(sessionHash, now())

      if (method === 'GET' && pathname === '/api/public/posts') {
        const posts = db.prepare(`
          SELECT id, title, category, summary, body, sourceTitle, sourceUrl, sourceStatus, audience, nextStep, deadline, publishedAt, updatedAt
          FROM posts WHERE status = 'published' ORDER BY publishedAt DESC, id DESC
        `).all()
        return send(response, 200, posts)
      }
      if (method === 'POST' && pathname === '/api/public/leads') {
        const input = await readJson(request)
        if (input.website) return send(response, 201, {})
        const fields = validateLead(input)
        if (now() >= leadWindowEnd) {
          leadWindowEnd = now() + 600
          leadCount = 0
        }
        if (leadCount >= 30) throw errorResponse(429, 'Đang có nhiều yêu cầu cùng lúc. Bố mẹ thử lại sau vài phút.')
        leadCount++
        db.prepare('INSERT INTO leads (name, phone, grade, province, need, topic, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)').run(...fields, new Date().toISOString())
        return send(response, 201, {})
      }
      const admin = getAdmin.get()
      const localDemo = admin?.email === localDemoUsername
      if (localDemo && publicOrigin) {
        throw errorResponse(403, 'Tài khoản thử chỉ dùng được trên máy local.')
      }
      if (method === 'GET' && pathname === '/api/admin/session') {
        const setup = db.prepare('SELECT 1 FROM setup WHERE expires > ?').get(now())
        return send(response, 200, {
          email: authenticated ? admin.email : null,
          setupRequired: !admin,
          setupReady: !admin && Boolean(setup),
          localDemo
        })
      }
      if (method === 'POST' && pathname === '/api/admin/login') {
        limitLogin()
        const { email, password, setupCode } = await readJson(request)
        if (typeof email !== 'string' || typeof password !== 'string' || email.length > 254 || password.length > 256) {
          throw errorResponse(400, 'Email hoặc mật khẩu không hợp lệ.')
        }
        const normalizedEmail = email.trim().toLowerCase()
        if (admin) {
          const key = await deriveKey(password, admin.salt, 64)
          if (!timingSafeEqual(key, Buffer.from(admin.password_hash, 'hex')) || normalizedEmail !== admin.email) {
            throw errorResponse(401, localDemo ? 'Tên đăng nhập hoặc mật khẩu không đúng.' : 'Email hoặc mật khẩu không đúng.')
          }
        } else {
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || password.length < 12) {
            throw errorResponse(400, 'Nhập email hợp lệ và mật khẩu có ít nhất 12 ký tự.')
          }
          const hash = typeof setupCode === 'string' ? digest(setupCode.trim()) : ''
          const activeCode = db.prepare('SELECT 1 FROM setup WHERE hash = ? AND expires > ?')
          if (!activeCode.get(hash, now())) throw errorResponse(401, 'Mã thiết lập sai hoặc đã hết hạn.')
          const salt = token()
          const key = await deriveKey(password, salt, 64)
          const inserted = db.prepare(`
            INSERT OR IGNORE INTO admin (id, email, salt, password_hash)
            SELECT 1, ?, ?, ? FROM setup WHERE hash = ? AND expires > ?
          `).run(normalizedEmail, salt, key.toString('hex'), hash, now())
          if (!inserted.changes) throw errorResponse(409, 'Thiết lập đã thay đổi. Hãy tải lại trang.')
          db.prepare('DELETE FROM setup').run()
        }
        const sessionToken = token()
        db.prepare('DELETE FROM sessions WHERE expires <= ? OR hash = ?').run(now(), sessionHash)
        db.prepare('INSERT INTO sessions VALUES (?, ?)').run(digest(sessionToken), now() + day)
        setSessionCookie(response, sessionToken, day)
        return send(response, 200, { email: normalizedEmail })
      }
      if (!authenticated) throw errorResponse(401, 'Bạn cần đăng nhập quản trị.')
      if (method === 'POST' && pathname === '/api/admin/logout') {
        db.prepare('DELETE FROM sessions WHERE hash = ?').run(sessionHash)
        setSessionCookie(response, '', 0)
        return send(response, 200, {})
      }
      if (method === 'GET' && pathname === '/api/admin/leads') {
        return send(response, 200, db.prepare('SELECT * FROM leads ORDER BY handled, id DESC').all())
      }
      const lead = pathname.match(/^\/api\/admin\/leads\/(\d+)$/)
      if (lead && (method === 'PUT' || method === 'DELETE')) {
        const result = method === 'DELETE' ? db.prepare('DELETE FROM leads WHERE id = ?').run(lead[1])
          : db.prepare('UPDATE leads SET handled = ? WHERE id = ?').run((await readJson(request)).handled === true ? 1 : 0, lead[1])
        if (!result.changes) throw errorResponse(404, 'Không tìm thấy yêu cầu này.')
        return send(response, 200, {})
      }
      if (pathname === '/api/admin/posts') {
        if (method === 'GET') {
          return send(response, 200, db.prepare('SELECT * FROM posts ORDER BY updatedAt DESC, id DESC').all())
        }
        if (method === 'POST') {
          const fields = validatePost(await readJson(request))
          const timestamp = new Date().toISOString()
          const result = insertPost.run(...fields, timestamp, fields.at(-1) === 'published' ? timestamp : null)
          return send(response, 201, getPost.get(result.lastInsertRowid))
        }
      }
      const admission = pathname.match(/^\/api\/admin\/admissions\/(schools|schedule)(?:\/([a-z0-9-]{1,48}))?$/)
      if (admission) {
        const [, kind, id] = admission
        if (method === 'GET' && !id) return send(response, 200, listAdmissions(kind))
        if ((method === 'PUT' && id) || (method === 'POST' && !id)) {
          const input = await readJson(request)
          if (!['draft', 'publish'].includes(input.action)) throw errorResponse(400, 'Chọn lưu nháp hoặc xuất bản.')
          const nextId = id || randomUUID()
          const record = validateAdmission(kind, input, nextId)
          const base = admissionDefaults[kind].find(item => item.id === id)
          db.exec('BEGIN IMMEDIATE')
          try {
            const existing = id ? getAdmission.get(kind, id) : null
            if (id && !existing && !base) throw errorResponse(404, 'Không tìm thấy mục tuyển sinh.')
            const revision = existing?.revision || 0
            if (id && input.revision !== revision) throw errorResponse(409, 'Mục này đã thay đổi. Tải lại trang để lấy bản mới.')
            if (kind === 'schools' && input.action === 'publish' &&
                listAdmissions(kind).some(item => item.id !== id && item.published?.code === record.code)) {
              throw errorResponse(400, 'Mã trường này đã có trong danh sách công khai.')
            }
            const payload = JSON.stringify(record)
            const draft = input.action === 'draft' ? payload : null
            const published = input.action === 'publish' ? payload : existing?.published || null
            saveAdmission.run(kind, nextId, revision + 1, draft, published)
            db.exec('COMMIT')
          } catch (error) {
            db.exec('ROLLBACK')
            throw error
          }
          return send(response, id ? 200 : 201, { id: nextId, items: listAdmissions(kind) })
        }
      }
      const match = pathname.match(/^\/api\/admin\/posts\/(\d+)$/)
      if (match && method === 'PUT') {
        const existing = getPost.get(match[1])
        if (!existing) throw errorResponse(404, 'Không tìm thấy bài viết.')
        const input = await readJson(request)
        const fields = validatePost(input)
        const timestamp = new Date(Math.max(Date.now(), Date.parse(existing.updatedAt) + 1)).toISOString()
        const publishedAt = fields.at(-1) === 'published' ? existing.publishedAt || timestamp : null
        if (!updatePost.run(...fields, timestamp, publishedAt, existing.id, String(input.updatedAt ?? '')).changes) {
          throw errorResponse(409, 'Bài viết đã đổi ở phiên khác. Tải lại danh sách để lấy bản mới.')
        }
        return send(response, 200, getPost.get(existing.id))
      }
      return send(response, 404, { error: 'Không tìm thấy chức năng.' })
    } catch (error) {
      if (!error.status) console.error(error)
      return send(response, error.status || 500, { error: error.status ? error.message : 'Máy chủ chưa xử lý được yêu cầu.' })
    }
  }
  return { handleCms, renderAdmissionBlocks, searchEntries }
}

if (require.main === module) {
  const db = openDatabase()
  if (db.prepare('SELECT 1 FROM admin').get()) {
    console.error('Tài khoản quản trị đã được tạo.')
    process.exitCode = 1
  } else {
    const setupCode = token()
    db.prepare('INSERT OR REPLACE INTO setup VALUES (1, ?, ?)').run(digest(setupCode), Math.floor(Date.now() / 1000) + 1800)
    console.log('Mã thiết lập quản trị (dùng một lần, hết hạn sau 30 phút): ' + setupCode)
  }
  db.close()
}

module.exports = { createCms }
