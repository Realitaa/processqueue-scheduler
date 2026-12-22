import { useI18n } from 'vue-i18n'
import { explainDecision } from '../algorithms/decisions'
import type { AlgorithmId, SchedulingDecision } from '../types/scheduler'

/** Localized sentence explaining why the scheduler chose a process. */
export function useDecisionReason() {
  const { t, n } = useI18n()

  function formatNumber(value: number): string {
    return n(value, { maximumFractionDigits: 2 })
  }

  function reasonText(algorithmId: AlgorithmId, decision: SchedulingDecision): string {
    const reason = explainDecision(algorithmId, decision)
    const label = reason.chosen.label
    if (reason.type === 'only') return t('decision.only', { label })

    const running = decision.candidates.find((item) => item.id === decision.runningId)
    const lead = !running ? 'dispatch' : running === reason.chosen ? 'keeps' : 'preempts'
    const sentence = [
      t(`decision.lead.${lead}`, { label, running: running?.label ?? '' }),
      t(`decision.because.${reason.criterion}`, {
        value: formatNumber(reason.value),
        queue: decision.candidates.map((item) => item.label).join(' → '),
      }),
    ]
    if (reason.type !== 'best') {
      const others = reason.tied.map((item) => item.label).join(', ')
      sentence.push(t(reason.type === 'tie' ? 'decision.tie' : 'decision.keepsTie', { others }))
    }
    return sentence.join(' ')
  }

  return { reasonText, formatNumber }
}
