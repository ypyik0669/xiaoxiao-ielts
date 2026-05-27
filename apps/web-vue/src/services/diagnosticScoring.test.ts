import { describe, expect, it } from 'vitest'
import { scoreLocalDiagnostic } from './diagnosticScoring'

describe('scoreLocalDiagnostic', () => {
  it('scores four skills locally and ranks the weakest routes first', () => {
    const result = scoreLocalDiagnostic({
      listening: { correct: 2, total: 5 },
      reading: { correct: 5, total: 5 },
      writing: {
        text: 'Governments should invest in public transport because it reduces congestion. This essay has a clear position, but it gives only one developed reason and no specific example.',
        checklist: { taskResponse: true, structure: true, lexicalRange: false, grammarControl: false },
      },
      speaking: {
        transcript: 'I use buses because they are cheap. Um I think public transport is useful but sometimes it is crowded.',
        seconds: 38,
        checklist: { fluency: false, lexicalRange: false, grammarControl: true, pronunciation: true },
      },
    })

    expect(result.scores).toEqual({
      L: 5,
      R: 8.5,
      W: 5.5,
      S: 5.5,
      overall: 6,
    })
    expect(result.weaknesses.map(item => item.skill)).toEqual(['L', 'W', 'S'])
    expect(result.recommendedRoutes.map(item => item.route)).toEqual(['/listening', '/writing', '/speaking'])
  })

  it('keeps missing evidence conservative instead of inventing high scores', () => {
    const result = scoreLocalDiagnostic({
      listening: { correct: 0, total: 0 },
      reading: { correct: 0, total: 0 },
      writing: {
        text: '',
        checklist: { taskResponse: false, structure: false, lexicalRange: false, grammarControl: false },
      },
      speaking: {
        transcript: '',
        seconds: 0,
        checklist: { fluency: false, lexicalRange: false, grammarControl: false, pronunciation: false },
      },
    })

    expect(result.scores).toEqual({
      L: 4,
      R: 4,
      W: 4,
      S: 4,
      overall: 4,
    })
    expect(result.weaknesses).toHaveLength(4)
    expect(result.recommendedRoutes[0]).toMatchObject({
      route: '/listening',
      reason: expect.stringContaining('先补'),
    })
  })
})
