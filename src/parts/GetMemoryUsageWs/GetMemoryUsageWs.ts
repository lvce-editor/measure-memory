import CDP from 'chrome-remote-interface'
import type { MemoryUsage } from '../MemoryUsage/MemoryUsage.ts'

export const getMemoryUsageWs = async (
  debuggingPort: string,
): Promise<MemoryUsage> => {
  const client = await CDP({
    host: 'localhost',
    port: Number(debuggingPort),
  })
  try {
    const { promise, resolve } = Promise.withResolvers<{
      readonly sessionId: string
    }>()
    client.Target.attachedToTarget(resolve)
    await client.Target.setAutoAttach({
      autoAttach: true,
      flatten: true,
      waitForDebuggerOnStart: true,
    })
    const { sessionId } = await promise
    await client.Runtime.enable(sessionId)
    const mem = await client.Runtime.getHeapUsage(sessionId)
    return mem
  } finally {
    await client.close()
  }
}
