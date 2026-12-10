import { describe, it, expect } from 'vitest'
import logicUnitsData from '@/modules/logic-quest/data/logicUnits.json'
import {
  expandCommands,
  simulateStageProgram,
} from '@/modules/logic-quest/engine/gridSimulator'

describe('Logic Quest 3D — gridSimulator & All 20 Stages Verification', () => {
  it('expands single and pair loop modifier blocks accurately', () => {
    const expanded = expandCommands(['LOOP_3', 'MOVE_FORWARD'])
    expect(expanded.map((s) => s.action)).toEqual([
      'MOVE_FORWARD',
      'MOVE_FORWARD',
      'MOVE_FORWARD',
    ])

    const pairExpanded = expandCommands([
      'LOOP2_PAIR',
      'MOVE_FORWARD',
      'TURN_RIGHT',
    ])
    expect(pairExpanded.map((s) => s.action)).toEqual([
      'MOVE_FORWARD',
      'TURN_RIGHT',
      'MOVE_FORWARD',
      'TURN_RIGHT',
    ])
  })

  it('verifies all 20 progressive stages across Units 1–5 are solvable with 3 stars', () => {
    const allStages = logicUnitsData.units.flatMap((u) => u.stages)
    expect(allStages).toHaveLength(20)

    for (const stage of allStages) {
      const result = simulateStageProgram(stage, stage.hintSequence, {
        patternSolved: true,
      })
      expect(
        result.status,
        `Stage ${stage.id} (${stage.title}) failed with: ${result.failReason}`
      ).toBe('win')
      expect(
        result.stars,
        `Stage ${stage.id} (${stage.title}) earned ${result.stars} stars instead of 3`
      ).toBe(3)
      expect(stage.hintSequence.length).toBeLessThanOrEqual(stage.maxSlots)
    }
  })

  it('detects falling into water and blocked obstacles accurately', () => {
    const stage1 = logicUnitsData.units[0].stages[0] // lq_1_1
    const waterRes = simulateStageProgram(stage1, ['TURN_LEFT', 'MOVE_FORWARD'])
    expect(waterRes.status).toBe('water')
    expect(waterRes.stars).toBe(0)

    const rockStage = logicUnitsData.units[0].stages[3] // lq_1_4
    const rockRes = simulateStageProgram(rockStage, ['TURN_RIGHT', 'MOVE_FORWARD'])
    expect(rockRes.status).toBe('blocked')
  })
})
