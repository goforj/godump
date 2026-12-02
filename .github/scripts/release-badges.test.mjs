import assert from 'node:assert/strict'
import test from 'node:test'
import { releaseMetadata } from './release-badges.mjs'

// apiFixture rejects unexpected API calls and verifies pagination.
function apiFixture(routes) {
  return async (endpoint, paginated = false) => {
    assert.equal(paginated, endpoint.includes('per_page=100'))
    assert.ok(endpoint in routes, `Unexpected endpoint: ${endpoint}`)
    return routes[endpoint]
  }
}

test('public release counts include all pages and omit drafts', async () => {
  const result = await releaseMetadata(apiFixture({
    'releases?per_page=100': [[{ tag_name: 'v2.0.0' }, { draft: true }], [{ tag_name: 'v3.0.0-rc.1', prerelease: true }]],
    'releases/latest': { tag_name: 'v2.0.0' }
  }))
  assert.deepEqual(result, { count: 2, version: 'v2.0.0', kind: 'release', display: 'v2.0.0' })
})

test('prereleases retain their scope when no stable release exists', async () => {
  assert.deepEqual(await releaseMetadata(apiFixture({ 'releases?per_page=100': [[{ tag_name: 'v1.0.0-rc.1', prerelease: true }]] })),
    { count: 1, version: 'v1.0.0-rc.1', kind: 'prerelease', display: 'v1.0.0-rc.1 (prerelease)' })
})

test('tag-only repositories report root module tags without counting them as releases', async () => {
  assert.deepEqual(await releaseMetadata(apiFixture({
    'releases?per_page=100': [[]],
    'tags?per_page=100': [[{ name: 'driver/a/v99.0.0' }, { name: 'v1.9.0' }, { name: 'v1.10.0' }, { name: 'v2.0.0-rc.1' }]]
  })), { count: 0, version: 'v1.10.0', kind: 'tag', display: 'v1.10.0 (tag)' })
})

test('unreleased repositories do not invent a version', async () => {
  assert.deepEqual(await releaseMetadata(apiFixture({ 'releases?per_page=100': [[]], 'tags?per_page=100': [[]] })),
    { count: 0, version: null, kind: null, display: 'unreleased' })
})

test('API failures leave publishing to fail instead of reporting a zero count', async () => {
  await assert.rejects(releaseMetadata(async () => { throw new Error('API unavailable') }), /API unavailable/)
})
