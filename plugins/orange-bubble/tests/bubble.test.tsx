import { expect, test } from 'claude-code/testing'

const row = (kind: string) => ({
  plugin: 'orange-bubble',
  component: 'UserMessage',
  props: { text: '안녕', origin: { kind }, isExpanded: false },
} as const)

test('own prompt (terminal, app, cloud app) draws in the orange bubble on every surface', async $ => {
  for (const kind of ['composer', 'bridge', 'sdk'])
  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...row(kind), surface } as never)
    expect((await ui.find({ type: 'Text', text: /안녕/ }))?.text).toBe('안녕')
    const boxes = await ui.findAll({ type: 'Box' })
    expect(boxes.some((b) => b.props.backgroundColor === '#f28c28')).toBe(true)
    await ui.unmount()
  }
})

test('a message from another session is left to the engine', async ($, on) => {
  on('ui.render', ($, e) => { const { Text } = $.ui.resolve(e); return <Text>engine</Text> })
  const ui = await $.ui.mount({ ...row('peer'), surface: 'desktop' } as never)
  expect((await ui.find({ type: 'Text' }))?.text).toBe('engine')
  await ui.unmount()
})
