import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import ts from 'typescript'

async function loadData(file) {
  const source = await readFile(new URL('../src/data/' + file, import.meta.url), 'utf8')
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  })
  return import('data:text/javascript;base64,' + Buffer.from(outputText).toString('base64'))
}
const { projects } = await loadData('projects.ts')
const { profile, achievements } = await loadData('profile.ts')
const { placements, resumeStack, credentials } = await loadData('resume.ts')

test('XARVIS résumé answers link to existing projects and cover the portfolio internships', async () => {
  const { journey } = await loadData('profile.ts')
  assert.equal(Object.keys(resumeStack).length, 4)
  for (const slug of Object.keys(resumeStack)) {
    assert.ok(projects.some((project) => project.slug === slug), slug)
  }
  for (const [year, role, org] of journey.filter(([, role]) => role.includes('Intern'))) {
    assert.ok(placements.some(([, text]) => text.includes(org) && text.includes(year) && text.includes(role)), org)
  }
  for (const [pattern, text] of credentials) {
    assert.ok(pattern.test(text.toLowerCase()), text)
  }
})

test('each certificate has a gallery entry, original PDF and preview', async () => {
  const folders = new Set(achievements.map(([, , folder]) => folder))
  assert.equal(folders.size, achievements.length)
  assert.equal(folders.has('water-quality'), false)
  const asset = (id, ext) => {
    const file = id === 'model-fiesta' ? 'water-quality' : id
    return readFile(new URL('../src/certificates/' + id + '/' + file + ext, import.meta.url))
  }
  for (const id of [
    'deloitte-analytics',
    'cttc-ai-ml',
    'model-fiesta',
    'google-generative-ai',
    'michigan-data-science',
    'ibm-ai',
    'isro-geodata',
  ]) {
    assert.ok(folders.has(id))
    assert.equal((await asset(id, '.pdf')).subarray(0, 5).toString(), '%PDF-')
    assert.equal((await asset(id, '.preview.webp')).subarray(8, 12).toString(), 'WEBP')
  }
  assert.ok(folders.has('google-cloud-arcade'))
  assert.equal((await asset('google-cloud-arcade', '.jpg')).subarray(0, 3).toString('hex'), 'ffd8ff')
})

test('the seven approved projects have distinct routes and complete case studies', () => {
  assert.equal(projects.length, 7)
  assert.equal(projects[0].slug, 'genesis')
  assert.equal(new Set(projects.map((p) => p.slug)).size, 7)
  for (const p of projects) {
    assert.match(p.slug, /^[a-z0-9-]+$/)
    for (const field of ['name', 'category', 'subtitle', 'summary', 'problem', 'solution', 'future'])
      assert.ok(p[field]?.trim())
    assert.ok(p.stages.length >= 2 && p.stages.every((s) => s.name && s.detail))
    assert.ok(p.stack.length && p.features.length)
    assert.ok(p.repo.startsWith(profile.github + '/'))
    if (p.demo) assert.equal(new URL(p.demo).protocol, 'https:')
  }
})

test('public downloads and both theme portraits contain the expected file formats', async () => {
  const asset = (path) => readFile(new URL('../public' + path, import.meta.url))
  assert.equal((await asset(profile.resume)).subarray(0, 5).toString(), '%PDF-')
  for (const theme of ['dark', 'light']) {
    assert.equal(profile.portrait[theme], '/images/Gyana-' + theme + '.png')
    const image = await asset(profile.portrait[theme])
    assert.equal(image.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
    assert.equal(image.readUInt32BE(16), image.readUInt32BE(20))
  }
})

test('each available project screenshot is a PNG for an existing case study', async () => {
  for (const slug of [
    'genesis',
    'jarvis',
    'mental-health-predictor',
    'covid-dashboard',
    'smartphone-dataset',
  ]) {
    assert.ok(projects.some((project) => project.slug === slug))
    const file = new URL('../public/images/projects/' + slug + '.png', import.meta.url)
    const png = await readFile(file)
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
    assert.ok(png.readUInt32BE(16) >= 640 && png.readUInt32BE(20) >= 360)
  }
})

test('XARVIS has a 64-dimensional quantized vector and scale for each token', async () => {
  const asset = (name) => readFile(new URL('../public/xarvis/' + name, import.meta.url))
  const tokens = JSON.parse(await asset('tokens.json'))
  const model = await asset('potion.bin')
  assert.ok(tokens.length > 10000)
  assert.equal(new Set(tokens).size, tokens.length)
  assert.equal(model.length, tokens.length * (64 + 4))
  for (let index = 0; index < tokens.length; index++) {
    const scale = model.readFloatLE(index * 4)
    assert.ok(Number.isFinite(scale) && scale >= 0)
  }
})

test('each architecture diagram has local SVG content and source links for the correct repository', async () => {
  for (const project of projects) {
    const file = new URL('../src/diagrams/' + project.slug + '.svg', import.meta.url)
    const svg = await readFile(file, 'utf8')
    assert.ok(svg.includes('id="repo-' + project.slug + '"'))
    assert.doesNotMatch(svg, /<(?:script|foreignObject|image|style)\b|\son\w+=/i)
    const links = [...svg.matchAll(/href="([^"]+)"/g)]
    assert.ok(links.length > 0)
    for (const [, href] of links) {
      assert.ok(href.toLowerCase().startsWith(project.repo.toLowerCase() + '/'), href)
    }
  }
})
