import type { Register } from 'claude-code'

const ORANGE = '#f28c28'
const INK = '#2b1606' // dark text on orange, contrast about 7:1

export const register: Register = on => {
  // Only rows the person typed in the composer; notifications and other sessions' messages keep the app's look.
  on('ui.render', { component: 'UserMessage', props: { origin: { kind: 'composer' } } }, async ($, e, next) => {
    if (e.props.isExpanded) return next(e)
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
