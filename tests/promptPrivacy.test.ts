import { expect, it } from 'vitest'
import { FsWorkspace } from '../cli/fs.ts'
import { createRun, runStage, stagePath } from '../pipeline/runner.ts'
import { StageBlocked, type Store } from '../pipeline/types.ts'
import { redactEmails } from '../pipeline/lib/promptPrivacy.ts'

it.each(['03_brief', '04_config'])('omits email from saved prompts and manual requests in %s', async stage => {
  const files = new Map<string, Uint8Array>()
  const store: Store = {
    async list(prefix) { return [...files.keys()].filter(key => key.startsWith(prefix)) },
    async read(key) { return files.get(key) ?? null },
    async write(key, data) { files.set(key, typeof data === 'string' ? new TextEncoder().encode(data) : data) },
  }
  const intake = JSON.stringify({ email: 'lead+test@example.com', pasted: 'Mango soda by café@example.org', images: [{file:'pack.png'}] })
  const path = (file: string) => stagePath('test', file)
  await createRun(store, {url:'https://example.com'}, 'test')
  await store.write(path('01_intake/output/input.json'), intake)
  await store.write(path('02_collect/output/signals.json'), '{}')
  await store.write(path('02_collect/output/products.raw.json'), '{}')
  await store.write(path('02_collect/output/site.md'), 'Hello support@example.org')
  await store.write(path('03_brief/output/brief.md'), 'Contact sales@example.org')
  await expect(runStage({
    store, workspace: new FsWorkspace('workspace'), env:{MODEL_PROVIDER:'manual'},
    model() { throw new Error('unexpected API call') },
  }, 'test', stage)).rejects.toBeInstanceOf(StageBlocked)
  const outputs = [...files.keys()].filter(key => key.endsWith('prompt.md') || key.endsWith('.request.md'))
  expect(outputs).toHaveLength(2)
  for (const key of outputs) {
    const text = new TextDecoder().decode(files.get(key))
    expect(text).not.toMatch(/"email":|@example\.|lead\+test/)
    expect(text).toContain('Mango soda')
    expect(text).toContain('pack.png')
  }
  expect(new TextDecoder().decode(files.get(path('01_intake/output/input.json')))).toBe(intake)
})

it('strips email in verification quotes and retry text, preserving social handles', () => {
  const text = JSON.stringify(['<owner+demo@sub.domain.co.uk>', 'sales%40example.com', '@soda'])
  expect(JSON.parse(redactEmails(text))).toEqual(['<[email removed]>', '[email removed]', '@soda'])
})
