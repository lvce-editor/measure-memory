export const parseTypeScriptDiagnostics = (output: string): number => {
  const match = /Instantiations:\s+(\d+)/.exec(output)
  if (!match) {
    return 0
  }
  return Number(match[1])
}
