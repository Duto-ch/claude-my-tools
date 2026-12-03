import type { Register } from 'claude-code'

const ORANGE = '#f28c28'
const INK = '#2b1606' // dark text on orange, contrast about 7:1
const OWN = new Set(['composer', 'bridge', 'sdk'])

export const register: Register = on => {
  // The person's own messages: typed at a terminal (composer), from the phone/web app (bridge) or a cloud session's app (sdk).
  // Notifications and other sessions' messages keep the app's look.
  on('ui.render', { component: 'UserMessage' }, async ($, e, next) => {
    if (e.props.isExpanded || !OWN.has(e.props.origin.kind)) return next(e)
    const { Box, Text } = $.ui.resolve(e)
    return (
      <Box flexDirection="row" justifyContent="flex-end">
        <Box backgroundColor={ORANGE} borderStyle="round" borderColor={ORANGE} paddingX={1}>
          <Text color={INK}>{e.props.text}</Text>
        </Box>
      </Box>
    )
  })
}
