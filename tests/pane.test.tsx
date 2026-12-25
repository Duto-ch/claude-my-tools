import { expect, test } from 'claude-code/testing'

const PANE = {
  plugin: 'my-tools',
  component: 'Pane',
  requestId: 'my-tools',
  props: { title: '연결된 도구', isFocused: false, bodyColumns: 48, placement: 'dock', scroll: { offset: 0, bodyRows: 30 }, view: {} },
} as const

test('the pane lists MCP servers and skills on every surface', async ($, on) => {
  on('command.register', () => ({ value: { command: 'my-tools' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.list', () => ({ value: [
    { name: 'graphify', description: 'Knowledge graph', source: 'user' },
    { name: 'my-own', description: 'No Korean line yet', source: 'user' },
    { name: 'help', description: 'Help', source: 'builtin' },
  ] }))
  on('tool.list', () => ({ value: [
    { name: 'mcp__pixellab__create_character', description: '', mcp: true },
    { name: 'mcp__pixellab__get_balance', description: '', mcp: true },
    { name: 'mcp__claude-code-remote__get_session', description: '', mcp: true },
    { name: 'Bash', description: '', mcp: false },
  ] }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.command.run({ command: 'my-tools', args: '', origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } })

  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect((await ui.find({ type: 'Text', text: /pixellab/ }))?.text).toContain('pixellab')
    expect((await ui.find({ type: 'Text', text: /도구 2개/ }))?.text).toContain('도구 2개')
    expect((await ui.find({ type: 'Text', text: /graphify/ }))?.text).toContain('/graphify')
    expect(await ui.find({ type: 'Text', text: /도트 캐릭터/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /관계 지도/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /No Korean line yet/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /claude-code-remote: 클라우드/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /\/help/ })).toBeUndefined()
    expect(await ui.find({ type: 'Text', text: /[·—…]/ })).toBeUndefined()
    await ui.unmount()
  }
})

test('/my-tools prints the list as text when no pane can be shown', async ($, on) => {
  on('command.register', () => ({ value: { command: 'my-tools' } }))
  on('ui.open', () => ({ value: { isPlaced: false, reason: 'not drawn here' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.list', () => ({ value: [{ name: 'pixelfx', description: 'Pixel effects', source: 'user' }] }))
  on('tool.list', () => ({ value: [{ name: 'mcp__pixellab__get_balance', description: '', mcp: true }] }))

  await $.session.start({ cwd: '/', surface: 'mobile', isInteractive: true })
  const out = await $.command.run({ command: 'my-tools', args: '', origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } })
  expect(out.text).toContain('pixellab (연결됨, 도구 1개): 도트 캐릭터')
  expect(out.text).toContain('/pixelfx: 도트 이펙트')
})
