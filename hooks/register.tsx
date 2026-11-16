import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Snapshot } from '../types'

const PANE = 'my-tools'
const TITLE = '연결된 도구'
// MCP servers the Claude app itself provides, shown apart from the ones the person added
const PLATFORM = new Set(['claude-code-remote', 'Claude_Docs', 'plugin-authoring', 'ccd_session', 'my-tools'])
const snap = atom({ plugin: 'my-tools', key: 'snap' } as const, null, { shape: 'snap-1' })

const short = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + '…' : s)

async function refresh($: EngineInterface) {
  const commands = await $.command.list()
  const skills = commands
    .filter(c => c.source === 'user')
    .map(c => ({ name: c.name, description: c.description }))
    .sort((a, b) => a.name.localeCompare(b.name))
  const counts = new Map<string, number>()
  for (const t of await $.tool.list()) {
    if (!t.mcp || !t.name.startsWith('mcp__')) continue
    const server = t.name.slice(5).split('__')[0] ?? ''
    if (!server) continue
    counts.set(server, (counts.get(server) ?? 0) + 1)
  }
  const servers = [...counts]
    .map(([name, tools]) => ({ name, tools, isPlatform: PLATFORM.has(name) }))
    .sort((a, b) => Number(a.isPlatform) - Number(b.isPlatform) || a.name.localeCompare(b.name))
  const now = new Date()
  const at = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  await update($, snap, () => ({ skills, servers, at }))
}

function asText(s: Snapshot | null): string {
  if (!s) return '아직 목록을 불러오지 못했습니다. 잠시 뒤 다시 /my-tools 를 입력하세요.'
  const mine = s.servers.filter(v => !v.isPlatform)
  const platform = s.servers.filter(v => v.isPlatform)
  const lines = [`MCP 서버 (${mine.length})`]
  if (mine.length === 0) lines.push('  없음')
  for (const v of mine) lines.push(`  ● ${v.name} · 연결됨 · 도구 ${v.tools}개`)
  lines.push('', `스킬 (${s.skills.length})`)
  if (s.skills.length === 0) lines.push('  없음')
  for (const k of s.skills) lines.push(`  ● /${k.name} — ${short(k.description, 70)}`)
  if (platform.length > 0) lines.push('', `앱 기본 제공: ${platform.map(v => v.name).join(', ')}`)
  lines.push('', `확인 ${s.at}`)
  return lines.join('\n')
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const ran = await next(e)
    await $.command.register({ name: 'my-tools', description: '연결된 스킬·MCP 서버 목록 창 열기' })
    void $.ui.open({ id: PANE, title: TITLE })
    void refresh($)
    return ran
  })

  on('command.run', { command: 'my-tools' }, async $ => {
    await refresh($)
    const { isPlaced } = await $.ui.open({ id: PANE, title: TITLE })
    const text = asText(await read($, snap))
    return { text: isPlaced ? `연결된 도구 창을 열었습니다.\n\n${text}` : text }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Button } = $.ui.resolve(e)
    const s = await read($, snap)
    const width = Math.max(24, (e.viewport?.columns ?? 48) - 4)
    const mine = s?.servers.filter(v => !v.isPlatform) ?? []
    const platform = s?.servers.filter(v => v.isPlatform) ?? []

    return (
      <Box flexDirection="column">
        <Box>
          <Text dimColor>{s ? `확인 ${s.at}  ` : '불러오는 중…  '}</Text>
          <Button key="refresh" label="새로고침" onPress={() => refresh($)} />
        </Box>
        <Text> </Text>
        <Text bold>MCP 서버 ({mine.length})</Text>
        {mine.length === 0 && <Text dimColor>  없음</Text>}
        {mine.map(v => (
          <Box key={`m-${v.name}`}>
            <Text>  ● {v.name} </Text>
            <Text dimColor>· 연결됨 · 도구 {v.tools}개</Text>
          </Box>
        ))}
        <Text> </Text>
        <Text bold>스킬 ({s?.skills.length ?? 0})</Text>
        {(s?.skills.length ?? 0) === 0 && <Text dimColor>  없음</Text>}
        {s?.skills.map(k => (
          <Box key={`s-${k.name}`} flexDirection="column">
            <Text>  ● /{k.name}</Text>
            <Text dimColor>    {short(k.description, width - 4)}</Text>
          </Box>
        ))}
        {platform.length > 0 && (
          <Box flexDirection="column">
            <Text> </Text>
            <Text dimColor>앱 기본 제공: {platform.map(v => v.name).join(', ')}</Text>
          </Box>
        )}
      </Box>
    )
  })
}
