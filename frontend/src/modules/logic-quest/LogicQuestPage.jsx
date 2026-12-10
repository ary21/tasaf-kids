import { useState, useMemo } from 'react'
import logicUnitsData from '@/modules/logic-quest/data/logicUnits.json'
import SkillPathMap from '@/modules/logic-quest/components/SkillPathMap'
import LogicStagePlayer from '@/modules/logic-quest/components/LogicStagePlayer'
import { useGameStore } from '@/store/gameStore'
import { useAuthStore } from '@/store/authStore'

export default function LogicQuestPage({ onOpenPremium }) {
  const units = useMemo(() => logicUnitsData.units || [], [])
  const [activeSelection, setActiveSelection] = useState(null) // { unit, stage }
  const completeLogicStage = useGameStore((s) => s.completeLogicStage)
  const isPremium = useAuthStore((s) => s.isPremium())

  const findNextStage = (currentUnit, currentStage) => {
    const uIdx = units.findIndex((u) => u.id === currentUnit.id)
    if (uIdx === -1) return null
    const sIdx = currentUnit.stages.findIndex((s) => s.id === currentStage.id)
    if (sIdx !== -1 && sIdx < currentUnit.stages.length - 1) {
      return { unit: currentUnit, stage: currentUnit.stages[sIdx + 1] }
    }
    if (uIdx < units.length - 1) {
      const nextUnit = units[uIdx + 1]
      if (nextUnit.tier === 'premium' && !isPremium) {
        return null
      }
      if (nextUnit.stages.length > 0) {
        return { unit: nextUnit, stage: nextUnit.stages[0] }
      }
    }
    return null
  }

  if (activeSelection) {
    const nextEntry = findNextStage(activeSelection.unit, activeSelection.stage)

    return (
      <LogicStagePlayer
        unit={activeSelection.unit}
        stage={activeSelection.stage}
        onWinStage={(stars, cardsUsed) => {
          const score = Math.max(50, 150 - cardsUsed * 10)
          completeLogicStage(
            activeSelection.stage.id,
            activeSelection.unit.id,
            stars,
            score
          )
        }}
        onNextStage={
          nextEntry
            ? () => setActiveSelection(nextEntry)
            : null
        }
        onBack={() => setActiveSelection(null)}
      />
    )
  }

  return (
    <SkillPathMap
      units={units}
      onSelectStage={(unit, stage) => setActiveSelection({ unit, stage })}
      onOpenPremium={onOpenPremium}
    />
  )
}
