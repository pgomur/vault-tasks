export interface StrengthKit {
  score: (password: string) => number
  passphrase: () => string
}

const WORDS = 6
let loading: Promise<StrengthKit> | null = null

function randomIndex(size: number): number {
  const limit = Math.floor(0x1_00_00_00_00 / size) * size
  const buffer = new Uint32Array(1)
  for (;;) {
    crypto.getRandomValues(buffer)
    const value = buffer[0] ?? 0
    if (value < limit) {
      return value % size
    }
  }
}

export function makePassphrase(words: readonly string[], count: number = WORDS): string {
  return Array.from({ length: count }, () => words[randomIndex(words.length)] ?? '').join('-')
}

async function languageWords(): Promise<Record<string, string[]>> {
  const [enWords, enNames, esWords, esNames] = await Promise.all([
    import('@zxcvbn-ts/language-en/dist/commonWords.json.mjs'),
    import('@zxcvbn-ts/language-en/dist/firstnames.json.mjs'),
    import('@zxcvbn-ts/language-es-es/dist/commonWords.json.mjs'),
    import('@zxcvbn-ts/language-es-es/dist/firstnames.json.mjs'),
  ])
  return {
    'commonWords-en': enWords.default,
    'firstnames-en': enNames.default,
    'commonWords-es-es': esWords.default,
    'firstnames-es-es': esNames.default,
  }
}

async function load(): Promise<StrengthKit> {
  const [{ ZxcvbnFactory }, common, dictionary] = await Promise.all([
    import('@zxcvbn-ts/core'),
    import('@zxcvbn-ts/language-common'),
    languageWords(),
  ])
  const zxcvbn = new ZxcvbnFactory({
    graphs: common.adjacencyGraphs,
    dictionary: { ...common.dictionary, ...dictionary },
  })
  const words = common.dictionary['diceware-common']
  return {
    score: (password) => zxcvbn.check(password).score,
    passphrase: () => makePassphrase(words),
  }
}

export function loadStrengthKit(): Promise<StrengthKit> {
  loading ??= load().catch((error: unknown) => {
    loading = null
    throw error
  })
  return loading
}
