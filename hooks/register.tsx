import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Snapshot } from '../types'

// Plain marks only in the drawn text: old Windows console fonts show · — … as other letters
const PANE = 'my-tools'
const TITLE = '연결된 도구'
// MCP servers the Claude app itself provides, shown apart from the ones the person added
const PLATFORM = new Set(['claude-code-remote', 'Claude_Docs', 'plugin-authoring', 'ccd_session', 'my-tools'])
const snap = atom({ plugin: 'my-tools', key: 'snap' } as const, null, { shape: 'snap-1' })

// One-line Korean descriptions, by server or skill name without its plugin prefix; a name missing here falls back to its own description
const ABOUT: Record<string, string> = {
  pixellab: '도트 캐릭터, 타일, 애니메이션을 AI로 생성',
  memory: '대화가 바뀌어도 기억할 메모 저장, 읽기',
  'claude-artifacts': '공유용 웹 페이지(아티팩트) 만들기, 갱신',
  'claude-code-remote': '클라우드 세션, 예약 작업, 환경 설정 관리',
  Claude_Docs: 'Claude 문서 만들기, 편집, 댓글',
  claude_ai_Claude_Docs: 'Claude 문서 만들기, 편집, 댓글',
  'claude-in-chrome': '내 크롬 브라우저 조작',
  'plugin_claude-platform_docs': 'Claude 개발자용 공식 문서 찾기',
  'plugin_context-mode_context-mode': '긴 출력을 따로 저장해 대화 용량 절약',
  'plugin-authoring': '플러그인 제작 도우미',
  ccd_session: '따로 할 작업 제안 카드 띄우기',
  ccd_session_mgmt: '앱의 다른 세션 목록 보기, 분리',
  ccd_view: '변경 내용, 작업 창 열기',
  ccd_window: '세션을 다른 창에서 열기',
  graphify: '코드, 문서를 관계 지도로 만들어 검색',
  pixelfx: '도트 이펙트 244종을 코드로 만들고 내보내기',
  naia: '내 PC의 NAIA로 애니풍 그림 생성',
  pixelbanana: '나노 바나나로 도트 그림 생성',
  'pixelbanana-anim': '캐릭터 그림 한 장을 도트 동작 시트로 변환',
  'sprite-gen': '게임 스프라이트, 로고, 영상 생성',
  'session-start-hook': '세션 시작 때 자동 실행할 준비 작업 만들기',
  'startup-hook-skill': '세션 시작 때 자동 실행할 준비 작업 만들기',
  'android-widget-builder': '안드로이드 홈 화면 위젯 만들기',
  'iphone-widget-builder': '아이폰 홈 화면 위젯 만들기',
  'artifact-emulator': '아티팩트가 실제로 어떻게 보이는지 확인',
  'built-in-browser': '앱 안의 브라우저 조작',
  'chrome-browser': '내 크롬 브라우저 조작',
  'computer-use': '내 컴퓨터 화면을 보고 앱 조작',
  'deep-research': '여러 자료를 조사해 보고서로 정리',
  docs: 'Claude 문서 작성',
  docx: '워드 파일 만들기, 편집',
  xlsx: '엑셀 파일 만들기, 편집',
  pptx: '파워포인트 파일 만들기, 편집',
  pdf: 'PDF 읽기, 합치기, 나누기, 만들기',
  'google-workspace': '구글 문서, 시트, 슬라이드 편집',
  'import-memory': '다른 AI의 기억을 Claude로 가져오기',
  morning: '아침 브리핑 만들기',
  'skill-creator': '새 스킬 만들기, 다듬기, 시험',
}
const about = (name: string, own = '') => ABOUT[name.split(':').pop() ?? name] ?? own

const short = (s: string, n: number) => (s.length > n ? s.slice(0, n - 3) + '...' : s)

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
  for (const v of mine) lines.push(`  ● ${v.name} (연결됨, 도구 ${v.tools}개)${about(v.name) && `: ${about(v.name)}`}`)
  lines.push('', `스킬 (${s.skills.length})`)
  if (s.skills.length === 0) lines.push('  없음')
  for (const k of s.skills) lines.push(`  ● /${k.name}: ${short(about(k.name, k.description), 70)}`)
  if (platform.length > 0) lines.push('', '앱 기본 제공', ...platform.map(v => `  ${v.name}${about(v.name) && `: ${about(v.name)}`}`))
  lines.push('', `확인 ${s.at}`)
  return lines.join('\n')
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const ran = await next(e)
    await $.command.register({ name: 'my-tools', description: '연결된 스킬, MCP 서버 목록 창 열기' })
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
          <Text dimColor>{s ? `확인 ${s.at}  ` : '불러오는 중...  '}</Text>
          <Button key="refresh" label="새로고침" onPress={() => refresh($)} />
        </Box>
        <Text> </Text>
        <Text bold>MCP 서버 ({mine.length})</Text>
        {mine.length === 0 && <Text dimColor>  없음</Text>}
        {mine.map(v => (
          <Box key={`m-${v.name}`} flexDirection="column">
            <Box>
              <Text>  ● {v.name} </Text>
              <Text dimColor>(연결됨, 도구 {v.tools}개)</Text>
            </Box>
            {about(v.name) && <Text dimColor>    {about(v.name)}</Text>}
          </Box>
        ))}
        <Text> </Text>
        <Text bold>스킬 ({s?.skills.length ?? 0})</Text>
        {(s?.skills.length ?? 0) === 0 && <Text dimColor>  없음</Text>}
        {s?.skills.map(k => (
          <Box key={`s-${k.name}`} flexDirection="column">
            <Text>  ● /{k.name}</Text>
            <Text dimColor>    {short(about(k.name, k.description), width - 4)}</Text>
          </Box>
        ))}
        {platform.length > 0 && (
          <Box flexDirection="column">
            <Text> </Text>
            <Text dimColor>앱 기본 제공</Text>
            {platform.map(v => (
              <Text key={`p-${v.name}`} dimColor>  {v.name}{about(v.name) && `: ${about(v.name)}`}</Text>
            ))}
          </Box>
        )}
      </Box>
    )
  })
}
