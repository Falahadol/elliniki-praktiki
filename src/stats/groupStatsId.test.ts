import { describe, expect, it } from 'vitest'
import { groupStatsDocId, parseGroupStatsDocId } from './groupStatsId'

describe('group stats ids', () => {
  it('keeps the ids conjugation stats were already saved under', () => {
    expect(groupStatsDocId('conjugation', 'B1')).toBe('B1')
    expect(parseGroupStatsDocId('B1')).toEqual({ exercise: 'conjugation', groupId: 'B1' })
  })

  it('prefixes other exercises and reads them back', () => {
    const id = groupStatsDocId('writing', 'irregular')
    expect(id).not.toBe(groupStatsDocId('conjugation', 'irregular'))
    expect(parseGroupStatsDocId(id)).toEqual({ exercise: 'writing', groupId: 'irregular' })
  })
})
