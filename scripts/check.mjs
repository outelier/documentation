#!/usr/bin/env node
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const WORKFLOW = '.github/workflows/publish.yaml'

const ASSERTIONS = [
  'TestRequiredPagesPresent',
  'TestFrontmatterTitles',
  'TestLocalLinksResolve',
  'TestNavigationTargetsResolve',
  'TestNavigationMetadata',
  'TestStarterScaffoldPreserved',
  'TestActionPins',
  'TestPublishWorkflowIdentity',
  'TestWorkflowPermissions',
  'TestDependencyPinIsLocked',
]

// Offline snapshot verified against official upstream releases and major tags
// on 2026-12-03: actions/checkout v7.0.1, actions/setup-node v7.2.0,
// pnpm/action-setup v6.1.1, actions/configure-pages v6.0.0,
// actions/upload-pages-artifact v5.0.0, actions/deploy-pages v5.0.1.
// To update, check each https://github.com/<owner>/<repo>/releases/latest and
// confirm refs/tags/vN exists, then edit this map. `pnpm check` is offline;
// repo-native Dependabot may bump action refs if the repository enables it.
const EXPECTED_ACTION_MAJORS = {
  'actions/checkout': 7,
  'actions/setup-node': 7,
  'pnpm/action-setup': 6,
  'actions/configure-pages': 6,
  'actions/upload-pages-artifact': 5,
  'actions/deploy-pages': 5,
}

const EXPECTED_DEPENDENCIES = {
  'docus': 'latest',
  'better-sqlite3': '^13.2.0',
  'nuxt': '^4.7.1',
}

const EXPECTED_PACKAGE_MANAGER =
  'pnpm@12.25.1+sha512.a6c677d7034d3d79af136f33db33cd6d4133d73fa565a06bd64a8f096d2537dd87a08d68e18ff377771ff51c18e2ec31be03b44670eb19e241890eae3aed016a'

const failures = []

function fail(assertion, message) {
  failures.push(`${assertion}: ${message}`)
}

function read(rel) {
  try {
    return readFileSync(join(root, rel), 'utf8')
  } catch {
    return null
  }
}

function exists(rel) {
  return existsSync(join(root, rel))
}

function isDirectory(rel) {
  try {
    return statSync(join(root, rel)).isDirectory()
  } catch {
    return false
  }
}

function walk(rel) {
  const abs = join(root, rel)
  if (!existsSync(abs)) return []
  const files = []
  for (const entry of readdirSync(abs, { withFileTypes: true })) {
    const child = rel ? `${rel}/${entry.name}` : entry.name
    if (entry.isDirectory()) files.push(...walk(child))
    else files.push(child)
  }
  return files.sort()
}

function linesOf(text) {
  return text.replace(/\r\n/g, '\n').split('\n')
}

function indentOf(line) {
  return line.match(/^\s*/)[0].length
}

function topLevelYaml(text, key) {
  const pattern = new RegExp(`^${key}:\\s*(.*)$`)
  for (const line of linesOf(text)) {
    const match = pattern.exec(line)
    if (match) return match[1].trim()
  }
  return null
}

function frontmatter(text) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)
  if (!match) return {}
  const data = {}
  for (const line of match[1].split(/\r?\n/)) {
    const entry = /^([A-Za-z0-9_.-]+):\s*(.*)$/.exec(line)
    if (entry) data[entry[1]] = entry[2].trim()
  }
  return data
}

const stripOrder = (segment) => segment.replace(/^\d+\./, '')

function routeFor(rel) {
  const withoutContent = rel.replace(/^content\//, '')
  if (withoutContent === 'index.md') return '/'
  const parts = withoutContent.split('/')
  const file = parts.pop()
  const dirs = parts.map(stripOrder).filter(Boolean)
  const name = stripOrder(file.replace(/\.md$/, ''))
  if (name === 'index') return `/${dirs.join('/')}`.replace(/\/$/, '') || '/'
  return `/${[...dirs, name].filter(Boolean).join('/')}`
}

function routeForDirectory(rel) {
  const parts = rel
    .replace(/^content\/?/, '')
    .split('/')
    .filter(Boolean)
    .map(stripOrder)
  return `/${parts.join('/')}`
}

const contentFiles = walk('content').filter((file) => file.endsWith('.md'))
const contentRoutes = new Map()
for (const file of contentFiles) contentRoutes.set(routeFor(file), file)

const navigationFiles = walk('content').filter((file) =>
  file.endsWith('/.navigation.yml') || file === '.navigation.yml'
)
const navigationSections = new Set(
  navigationFiles.map((file) => file.replace(/\/?\.navigation\.yml$/, ''))
)

const EXTERNAL_TARGET = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i

function isExternalTarget(target) {
  return EXTERNAL_TARGET.test(target)
}

function directoryRoute(route) {
  return route.endsWith('/') ? route : route.slice(0, route.lastIndexOf('/') + 1)
}

function normalizeRoute(route) {
  const segments = []
  for (const segment of route.split('/')) {
    if (!segment || segment === '.') continue
    if (segment === '..') segments.pop()
    else segments.push(segment)
  }
  return `/${segments.join('/')}`
}

function cleanRoute(route) {
  const withoutQuery = route.split('#')[0].split('?')[0]
  return normalizeRoute(withoutQuery.endsWith('.md') ? withoutQuery.slice(0, -3) : withoutQuery)
}

function resolvePageTarget(file, raw) {
  if (isExternalTarget(raw)) return null
  if (raw.startsWith('#') || raw.startsWith('?')) return routeFor(file)
  if (raw.startsWith('/')) return cleanRoute(raw)
  return cleanRoute(`${directoryRoute(routeFor(file))}${raw}`)
}

function resolveNavigationTarget(section, raw) {
  if (isExternalTarget(raw)) return null
  const sectionRoute = routeForDirectory(section)
  if (raw.startsWith('#') || raw.startsWith('?')) return sectionRoute
  if (raw.startsWith('/')) return cleanRoute(raw)
  const prefix = sectionRoute === '/' ? '/' : `${sectionRoute}/`
  return cleanRoute(`${prefix}${raw}`)
}

function collectTargets(text) {
  const targets = []
  const markdown = /(!?)\[[^\]]*\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/g
  let match
  while ((match = markdown.exec(text))) {
    if (!match[1]) targets.push(match[2])
  }
  const toLine = /^\s*to:\s*["']?([^"'\s]+)["']?\s*$/gm
  while ((match = toLine.exec(text))) targets.push(match[1])
  const hrefLine = /^\s*href:\s*["']?([^"'\s]+)["']?\s*$/gm
  while ((match = hrefLine.exec(text))) targets.push(match[1])
  return targets
}

function sameRecord(left, right) {
  const leftKeys = Object.keys(left || {}).sort()
  const rightKeys = Object.keys(right || {}).sort()
  if (leftKeys.length !== rightKeys.length) return false
  return leftKeys.every((key, index) => key === rightKeys[index] && left[key] === right[key])
}

function blockEntries(lines, startIndex, baseIndent) {
  const entries = []
  for (let index = startIndex + 1; index < lines.length; index += 1) {
    const line = lines[index]
    if (!line.trim()) continue
    if (indentOf(line) <= baseIndent) break
    entries.push(line)
  }
  return entries
}

function parseJobs(lines) {
  const jobsIndex = lines.findIndex((line) => /^jobs:\s*$/.test(line))
  if (jobsIndex < 0) return []
  const jobs = []
  let current = null
  for (let index = jobsIndex + 1; index < lines.length; index += 1) {
    const line = lines[index]
    const trimmed = line.trim()
    if (!trimmed) {
      if (current) current.lines.push({ text: line, index })
      continue
    }
    const indent = indentOf(line)
    if (indent === 0) break
    if (indent === 2 && /^[A-Za-z0-9_-]+:\s*$/.test(trimmed)) {
      if (current) current.end = index - 1
      current = {
        name: trimmed.slice(0, -1),
        start: index,
        end: lines.length - 1,
        lines: [],
      }
      jobs.push(current)
      continue
    }
    if (current) current.lines.push({ text: line, index })
  }
  return jobs
}

function jobPermissions(job) {
  const index = job.lines.findIndex((entry) => /^    permissions:\s*$/.test(entry.text))
  if (index < 0) return []
  const permissions = []
  for (let cursor = index + 1; cursor < job.lines.length; cursor += 1) {
    const { text } = job.lines[cursor]
    if (!text.trim()) continue
    if (indentOf(text) <= 4) break
    if (text.trim().startsWith('#')) continue
    permissions.push(text.trim())
  }
  return permissions.sort()
}

// TestRequiredPagesPresent
const requiredPages = [
  'content/3.reference/1.architecture.md',
  'content/3.reference/2.repositories.md',
  'content/3.reference/3.build-sequence.md',
  'content/3.reference/4.distribution.md',
]
for (const page of requiredPages) {
  if (!exists(page)) fail('TestRequiredPagesPresent', `missing ${page}`)
}
for (const section of ['content/3.reference', 'content/4.guides']) {
  if (!isDirectory(section)) {
    fail('TestRequiredPagesPresent', `missing authored section ${section}`)
  } else if (!exists(`${section}/.navigation.yml`)) {
    fail('TestRequiredPagesPresent', `missing navigation ${section}/.navigation.yml`)
  }
}
for (const forbidden of ['content/5.outelier', 'content/outelier']) {
  if (exists(forbidden)) {
    fail('TestRequiredPagesPresent', `unexpected page path ${forbidden}`)
  }
}
for (const route of contentRoutes.keys()) {
  if (route === '/outelier' || route.startsWith('/outelier/')) {
    fail('TestRequiredPagesPresent', `unexpected page route ${route}`)
  }
}

// TestFrontmatterTitles
const authoredFiles = contentFiles.filter(
  (file) => file.startsWith('content/3.reference/') || file.startsWith('content/4.guides/')
)
const installation = 'content/1.getting-started/3.installation.md'
if (exists(installation)) authoredFiles.push(installation)
for (const file of authoredFiles) {
  const text = read(file)
  if (text == null) continue
  const title = frontmatter(text).title
  if (!title) fail('TestFrontmatterTitles', `${file} is missing a non-empty title`)
}

// TestLocalLinksResolve
const linkFiles = new Set([...contentFiles, ...navigationFiles])
for (const file of linkFiles) {
  const text = read(file)
  if (text == null) continue
  const isNavigation = file.endsWith('.navigation.yml')
  const section = isNavigation ? file.replace(/\/?\.navigation\.yml$/, '') : null
  for (const raw of collectTargets(text)) {
    const target = isNavigation
      ? resolveNavigationTarget(section, raw)
      : resolvePageTarget(file, raw)
    if (target == null) continue
    const resolvesToSection =
      isNavigation &&
      [...navigationSections].some((navSection) => routeForDirectory(navSection) === target)
    if (target === '/outelier' || target.startsWith('/outelier/')) {
      fail('TestLocalLinksResolve', `${file} links to unresolved ${raw}`)
    } else if (!contentRoutes.has(target) && !resolvesToSection) {
      fail('TestLocalLinksResolve', `${file} links to unresolved ${raw}`)
    }
  }
}

// TestNavigationTargetsResolve
for (const file of navigationFiles) {
  const section = file.replace(/\/?\.navigation\.yml$/, '')
  if (section === 'content' || !section.startsWith('content/')) {
    fail('TestNavigationTargetsResolve', `${file} has no authored section directory`)
  } else if (!isDirectory(section)) {
    fail('TestNavigationTargetsResolve', `${file} has no corresponding section directory ${section}`)
  }
  const text = read(file)
  if (text == null) continue
  for (const raw of collectTargets(text)) {
    const target = resolveNavigationTarget(section, raw)
    if (target == null) continue
    const resolvesToSection = [...navigationSections].some(
      (navSection) => routeForDirectory(navSection) === target
    )
    if (!contentRoutes.has(target) && !resolvesToSection) {
      fail('TestNavigationTargetsResolve', `${file} target ${raw} does not resolve`)
    }
  }
}

// TestNavigationMetadata
for (const [file, expectedTitle] of [
  ['content/3.reference/.navigation.yml', 'Reference'],
  ['content/4.guides/.navigation.yml', 'Guides'],
]) {
  const text = read(file)
  if (text == null) {
    fail('TestNavigationMetadata', `missing ${file}`)
    continue
  }
  if (topLevelYaml(text, 'title') !== expectedTitle) {
    fail('TestNavigationMetadata', `${file} must have title: ${expectedTitle}`)
  }
  if (topLevelYaml(text, 'icon') !== 'false') {
    fail('TestNavigationMetadata', `${file} must set icon: false`)
  }
}
const index = read('content/index.md')
if (index == null) {
  fail('TestNavigationMetadata', 'missing content/index.md')
} else {
  const heroTitle = /#title\s*\r?\n\s*([^\r\n]+)/.exec(index)
  const heroDescription = /#description\s*\r?\n\s*([^\r\n]+)/.exec(index)
  if (!heroTitle || heroTitle[1].trim() !== 'Outelier') {
    fail('TestNavigationMetadata', 'content/index.md hero title must be Outelier')
  }
  if (!heroDescription || heroDescription[1].trim() === '') {
    fail('TestNavigationMetadata', 'content/index.md hero description must be non-empty')
  }
  if (!/to:\s*\/reference\/architecture\b/.test(index)) {
    fail('TestNavigationMetadata', 'content/index.md must link to /reference/architecture')
  }
}

// TestStarterScaffoldPreserved
for (const file of [
  'content/1.getting-started/2.introduction.md',
  'content/2.essentials/1.markdown-syntax.md',
  'nuxt.config.ts',
  'public/favicon.ico',
  'pnpm-workspace.yaml',
  'pnpm-lock.yaml',
]) {
  if (!exists(file)) fail('TestStarterScaffoldPreserved', `missing ${file}`)
}
const packageText = read('package.json')
let packageJson = null
if (packageText == null) {
  fail('TestStarterScaffoldPreserved', 'missing package.json')
} else {
  try {
    packageJson = JSON.parse(packageText)
  } catch {
    fail('TestStarterScaffoldPreserved', 'package.json is not valid JSON')
  }
  if (packageJson) {
    if (!sameRecord(packageJson.dependencies, EXPECTED_DEPENDENCIES)) {
      fail('TestStarterScaffoldPreserved', 'package.json dependencies changed')
    }
    if (packageJson.packageManager !== EXPECTED_PACKAGE_MANAGER) {
      fail('TestStarterScaffoldPreserved', 'package.json packageManager changed')
    }
    if (packageJson.scripts?.dev !== 'nuxt dev' || packageJson.scripts?.build !== 'nuxt build') {
      fail('TestStarterScaffoldPreserved', 'package.json dev/build scripts changed')
    }
  }
}

// TestActionPins
const workflow = read(WORKFLOW)
if (workflow == null) {
  fail('TestActionPins', `missing ${WORKFLOW}`)
} else {
  const usesEntries = [...workflow.matchAll(/^\s*(?:-\s*)?uses:\s*["']?([^"'\s#]+)["']?/gm)].map(
    (match) => match[1]
  )
  if (usesEntries.length === 0) fail('TestActionPins', 'no uses entries found')
  for (const entry of usesEntries) {
    if (entry.startsWith('./')) continue
    const separator = entry.lastIndexOf('@')
    if (separator < 1) {
      fail('TestActionPins', `uses ${entry} is not pinned to a stable major tag`)
      continue
    }
    const action = entry.slice(0, separator)
    const ref = entry.slice(separator + 1)
    const major = /^v(\d+)$/.exec(ref)
    if (!major) {
      fail('TestActionPins', `uses ${entry} is not a stable @vN major tag`)
      continue
    }
    const expected = EXPECTED_ACTION_MAJORS[action]
    if (expected === undefined) {
      fail('TestActionPins', `uses ${entry} has no verified latest stable major`)
      continue
    }
    if (Number(major[1]) !== expected) {
      fail('TestActionPins', `uses ${entry} must use @v${expected}`)
    }
  }
}

// TestPublishWorkflowIdentity
const workflowFiles = walk('.github/workflows').filter((file) => /\.ya?ml$/.test(file))
if (!exists(WORKFLOW)) fail('TestPublishWorkflowIdentity', `missing ${WORKFLOW}`)
if (exists('.github/workflows/publish.yml')) {
  fail('TestPublishWorkflowIdentity', '.github/workflows/publish.yml alias must not exist')
}
const publishWorkflows = []
for (const file of workflowFiles) {
  const text = read(file)
  if (text != null && topLevelYaml(text, 'name') === 'Publish') publishWorkflows.push(file)
}
if (!publishWorkflows.includes(WORKFLOW)) {
  fail('TestPublishWorkflowIdentity', `${WORKFLOW} must define name: Publish`)
}
for (const file of publishWorkflows) {
  if (file !== WORKFLOW) {
    fail('TestPublishWorkflowIdentity', `${file} also defines the Publish workflow`)
  }
}
for (const file of workflowFiles) {
  if (file === WORKFLOW) continue
  const text = read(file)
  if (text != null && /uses:\s*actions\/(?:deploy-pages|upload-pages-artifact)@/.test(text)) {
    fail('TestPublishWorkflowIdentity', `${file} also defines a Pages deployment workflow`)
  }
}

// TestWorkflowPermissions
if (workflow == null) {
  fail('TestWorkflowPermissions', `missing ${WORKFLOW}`)
} else {
  const workflowLines = linesOf(workflow)
  if (workflowLines.some((line) => /^on:\s*\S/.test(line))) {
    fail('TestWorkflowPermissions', 'unsupported workflow shape: on must be block-style')
  }
  if (workflowLines.some((line) => /^permissions:\s*\S/.test(line))) {
    fail('TestWorkflowPermissions', 'unsupported workflow shape: permissions must be block-style')
  }
  if (workflowLines.some((line) => /^jobs:\s*\S/.test(line))) {
    fail('TestWorkflowPermissions', 'unsupported workflow shape: jobs must be block-style')
  }
  const jobsIndex = workflowLines.findIndex((line) => /^jobs:\s*$/.test(line))
  if (jobsIndex >= 0) {
    for (const line of workflowLines.slice(jobsIndex + 1)) {
      if (indentOf(line) === 0) break
      if (/^  [A-Za-z0-9_-]+:\s*\S/.test(line)) {
        fail('TestWorkflowPermissions', 'unsupported workflow shape: jobs must be block-style')
        break
      }
    }
  }
  const topPermissionsIndex = workflowLines.findIndex((line) => /^permissions:\s*$/.test(line))
  if (topPermissionsIndex < 0) {
    fail('TestWorkflowPermissions', 'missing top-level permissions')
  } else {
    const entries = blockEntries(workflowLines, topPermissionsIndex, 0)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#'))
    if (entries.length !== 1 || entries[0] !== 'contents: read') {
      fail('TestWorkflowPermissions', 'top-level permissions must be exactly contents: read')
    }
  }

  const onIndex = workflowLines.findIndex((line) => /^on:\s*$/.test(line))
  const onEntries =
    onIndex >= 0 ? blockEntries(workflowLines, onIndex, 0).map((line) => line.trim()) : []
  if (!onEntries.some((line) => /^pull_request:/.test(line))) {
    fail('TestWorkflowPermissions', 'pull_request trigger is required')
  }

  const jobs = parseJobs(workflowLines)
  const deployJobs = jobs.filter((job) =>
    job.lines.some((entry) => /uses:\s*actions\/deploy-pages@/.test(entry.text))
  )
  if (deployJobs.length !== 1) {
    fail('TestWorkflowPermissions', `expected exactly one deployment job, found ${deployJobs.length}`)
  } else {
    const deploy = deployJobs[0]
    const deployText = deploy.lines.map((entry) => entry.text).join('\n')
    const permissions = jobPermissions(deploy)
    const required = ['id-token: write', 'pages: write']
    if (!required.every((permission) => permissions.includes(permission))) {
      fail('TestWorkflowPermissions', 'deployment job needs pages: write and id-token: write')
    }
    if (permissions.length !== required.length) {
      fail('TestWorkflowPermissions', 'deployment job permissions must be exactly pages: write and id-token: write')
    }
    if (!/^\s{4}environment:\s*$/m.test(deployText) || !/^\s+name:\s*github-pages\s*$/m.test(deployText)) {
      fail('TestWorkflowPermissions', 'deployment job must use the protected github-pages environment')
    }
    if (!/^\s{4}needs:\s*\S+/m.test(deployText)) {
      fail('TestWorkflowPermissions', 'deployment job must depend on the build job')
    }
    if (!/event_name\s*==\s*['"]push['"]/.test(deployText)) {
      fail('TestWorkflowPermissions', 'deployment job must be gated to push events')
    }
    if (!/github\.event\.repository\.default_branch/.test(deployText)) {
      fail('TestWorkflowPermissions', 'deployment job must gate on the repository default branch')
    }
  }

  const deployRanges = deployJobs.map((job) => [job.start, job.end])
  workflowLines.forEach((line, index) => {
    if (/^\s*(pages:\s*write|id-token:\s*write)\s*$/.test(line)) {
      const insideDeployment = deployRanges.some(([start, end]) => index >= start && index <= end)
      if (!insideDeployment) {
        fail('TestWorkflowPermissions', `${line.trim()} appears outside the protected deployment job`)
      }
    }
  })

  const buildJobs = jobs.filter((job) =>
    job.lines.some((entry) => /uses:\s*actions\/upload-pages-artifact@/.test(entry.text))
  )
  if (buildJobs.length !== 1) {
    fail('TestWorkflowPermissions', `expected exactly one build job, found ${buildJobs.length}`)
  } else {
    const build = buildJobs[0]
    const buildText = build.lines.map((entry) => entry.text).join('\n')
    if (/^\s{4}environment:\s*$/m.test(buildText)) {
      fail('TestWorkflowPermissions', 'build job must not declare an environment')
    }
    if (/^\s*(pages:\s*write|id-token:\s*write)\s*$/m.test(buildText)) {
      fail('TestWorkflowPermissions', 'build job must not request write permissions')
    }
    if (/uses:\s*actions\/deploy-pages@/.test(buildText)) {
      fail('TestWorkflowPermissions', 'build job must not deploy')
    }
    if (
      !/event_name\s*==\s*['"]push['"]/.test(buildText) ||
      !/github\.event\.repository\.default_branch/.test(buildText)
    ) {
      fail('TestWorkflowPermissions', 'preview generation must be gated to the default branch')
    }
    if (!/--frozen-lockfile/.test(buildText)) {
      fail('TestWorkflowPermissions', 'install must use --frozen-lockfile')
    }
  }
  for (const job of jobs) {
    if (deployJobs.includes(job)) continue
    if (job.lines.some((entry) => /^\s{4}environment:\s*$/.test(entry.text))) {
      fail('TestWorkflowPermissions', `${job.name} job must not declare an environment`)
    }
  }
}

// TestDependencyPinIsLocked
const lock = read('pnpm-lock.yaml')
if (packageJson == null) {
  fail('TestDependencyPinIsLocked', 'package.json is missing or invalid')
} else {
  if (!sameRecord(packageJson.dependencies, EXPECTED_DEPENDENCIES)) {
    fail('TestDependencyPinIsLocked', 'package.json dependencies changed')
  }
  if (packageJson.packageManager !== EXPECTED_PACKAGE_MANAGER) {
    fail('TestDependencyPinIsLocked', 'package.json packageManager changed')
  }
}
if (lock == null) {
  fail('TestDependencyPinIsLocked', 'missing pnpm-lock.yaml')
} else {
  // The CI install uses --frozen-lockfile, which validates the full graph.
  // This offline gate checks the project importer and rejects latest resolutions.
  const importerMarker = '\n  .:\n    dependencies:'
  const importerStart = lock.indexOf(importerMarker)
  if (importerStart < 0) {
    fail('TestDependencyPinIsLocked', 'could not locate the project importer in pnpm-lock.yaml')
  } else {
    const packagesStart = lock.indexOf('\npackages:', importerStart)
    const importer = lock.slice(importerStart, packagesStart > importerStart ? packagesStart : undefined)
    const versions = new Map()
    const entryPattern = /^ {6}([A-Za-z0-9@/._-]+):\n {8}specifier: [^\n]+\n {8}version: ([^\n]+)$/gm
    let match
    while ((match = entryPattern.exec(importer))) versions.set(match[1], match[2])
    if (versions.size === 0) {
      fail('TestDependencyPinIsLocked', 'project importer has no dependency resolutions')
    }
    for (const name of Object.keys(EXPECTED_DEPENDENCIES)) {
      const version = versions.get(name)
      if (!version) {
        fail('TestDependencyPinIsLocked', `${name} is missing from the project importer`)
      } else if (version === 'latest' || !/^\d+\.\d+\.\d+/.test(version)) {
        fail('TestDependencyPinIsLocked', `${name} is not resolved to a concrete version`)
      }
    }
  }
  if (/^ {8}version: latest$/m.test(lock)) {
    fail('TestDependencyPinIsLocked', 'lockfile contains a latest dependency resolution')
  }
  if (/^ {2}[^\n]+@latest:$/m.test(lock)) {
    fail('TestDependencyPinIsLocked', 'lockfile contains a latest package resolution')
  }
  if (!/^ {2}docus@\d+\.\d+\.\d+[^\n]*:$/m.test(lock)) {
    fail('TestDependencyPinIsLocked', 'docus package resolution is missing or not concrete')
  }
}
if (workflow == null) {
  fail('TestDependencyPinIsLocked', `missing ${WORKFLOW}`)
} else {
  if (!/pnpm install --frozen-lockfile/.test(workflow)) {
    fail('TestDependencyPinIsLocked', 'workflow must install with pnpm install --frozen-lockfile')
  }
  if (/--no-frozen-lockfile|pnpm update/.test(workflow)) {
    fail('TestDependencyPinIsLocked', 'workflow must never run a non-frozen install or pnpm update')
  }
}

for (const assertion of ASSERTIONS) {
  const assertionFailures = failures.filter((failure) => failure.startsWith(`${assertion}: `))
  if (assertionFailures.length > 0) {
    for (const failure of assertionFailures) console.log(failure)
  } else {
    console.log(`${assertion}: ok`)
  }
}

process.exit(failures.length > 0 ? 1 : 0)
