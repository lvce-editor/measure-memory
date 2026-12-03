import { WorkerInitializationError } from '../Errors/Errors.ts'
import * as WorkerState from '../WorkerState/WorkerState.ts'

interface WorkerPage {
  readonly waitForFunction: (
    predicate: (expected: number) => boolean,
    expected: number,
    options: { readonly timeout: number },
  ) => Promise<unknown>
}

const waitForState = async (
  page: WorkerPage,
  value: number,
  state: number,
): Promise<number> => {
  await page.waitForFunction(
    (expected) =>
      (globalThis as typeof globalThis & { __workerDidLaunch?: number })
        .__workerDidLaunch === expected,
    value,
    {
      timeout: 5000,
    },
  )
  return state
}

export const waitForWorkerReady = async (page: WorkerPage): Promise<void> => {
  const workerState = await Promise.race([
    waitForState(page, 1, WorkerState.Launched),
    waitForState(page, 2, WorkerState.Error),
  ])

  if (workerState === WorkerState.Error) {
    throw new WorkerInitializationError('Worker failed to initialize')
  }
}
