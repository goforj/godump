import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

// releaseMetadata counts public GitHub releases and distinguishes root module tags.
export async function releaseMetadata(api) {
  const releases = (await api('releases?per_page=100', true)).flat().filter(release => !release.draft)
  if (releases.some(release => !release.prerelease)) {
    const latest = await api('releases/latest')
    return { count: releases.length, version: latest.tag_name, kind: 'release', display: latest.tag_name }
  }
  const prerelease = releases.find(release => release.prerelease)
  if (prerelease) return { count: releases.length, version: prerelease.tag_name, kind: 'prerelease', display: `${prerelease.tag_name} (prerelease)` }
  const tags = (await api('tags?per_page=100', true)).flat()
    .map(tag => tag.name).filter(tag => /^v\d+\.\d+\.\d+$/.test(tag))
    .sort((a, b) => b.localeCompare(a, 'en', { numeric: true }))
  return { count: 0, version: tags[0] || null, kind: tags.length ? 'tag' : null, display: tags.length ? `${tags[0]} (tag)` : 'unreleased' }
}

// publish updates only this repository's public release badge feed.
async function publish() {
  const repo = process.env.GITHUB_REPOSITORY
  if (!/^goforj\/[a-z0-9-]+$/.test(repo || '')) throw new Error('Expected a GoForj repository in GITHUB_REPOSITORY')
  const api = (endpoint, paginated = false, payload) => {
    const args = ['api', ...(paginated ? ['--paginate', '--slurp'] : []), `repos/${repo}${endpoint ? `/${endpoint}` : ''}`]
    if (payload) args.push('--method', 'POST', '--input', '-')
    return JSON.parse(execFileSync('gh', args, { input: payload ? JSON.stringify(payload) : undefined, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }))
  }
  const optional = endpoint => {
    try { return api(endpoint) } catch (error) {
      if (/HTTP 404/.test(error.stderr?.toString() || '')) return null
      throw error
    }
  }
  const metadata = await releaseMetadata(api)
  const content = JSON.stringify(metadata, null, 2) + '\n'
  const branch = 'release-badges'
  if (!optional(`git/ref/heads/${branch}`)) {
    const repository = api('')
    const ref = api(`git/ref/heads/${repository.default_branch}`)
    api('git/refs', false, { ref: `refs/heads/${branch}`, sha: ref.object.sha })
  }
  const endpoint = 'contents/release.json'
  const previous = optional(`${endpoint}?ref=${branch}`)
  if (previous && Buffer.from(previous.content, 'base64').toString('utf8') === content) {
    console.log('Release badge feed is current.')
    return
  }
  const payload = { branch, message: 'chore: refresh release badges', content: Buffer.from(content).toString('base64'), ...(previous ? { sha: previous.sha } : {}) }
  execFileSync('gh', ['api', '--method', 'PUT', `repos/${repo}/${endpoint}`, '--input', '-'], { input: JSON.stringify(payload), stdio: ['pipe', 'ignore', 'pipe'] })
  console.log(`Published ${metadata.count} releases; latest ${metadata.display}.`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await publish()
