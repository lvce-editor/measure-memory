import { expect, test, jest } from '@jest/globals'
import { MemoryLimitExceededError } from '../src/parts/Errors/Errors.ts'

const mockExeca = {
  execa:
    jest.fn<
      (
        ...args: readonly unknown[]
      ) => Promise<{ exitCode: number; stderr: string; stdout: string }>
    >(),
}

jest.unstable_mockModule('execa', () => mockExeca)

const { measureTypeScriptMemory } =
  await import('../src/parts/MeasureTypeScriptMemory/MeasureTypeScriptMemory.ts')

test('measureTypeScriptMemory - below threshold', async () => {
  mockExeca.execa.mockResolvedValue({
    exitCode: 0,
    stderr: '',
    stdout: `Files: 574
Instantiations: 5000`,
  })

  const instantiations = await measureTypeScriptMemory({
    folderPath: '.',
    threshold: 10_000,
  })
  expect(instantiations).toBe(5000)
})

test('measureTypeScriptMemory - exceeds threshold', async () => {
  mockExeca.execa.mockResolvedValue({
    exitCode: 0,
    stderr: '',
    stdout: `Files: 574
Instantiations: 6375`,
  })

  await expect(
    measureTypeScriptMemory({
      folderPath: '.',
      threshold: 1,
    }),
  ).rejects.toThrow(MemoryLimitExceededError)
})
