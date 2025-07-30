import { useCallback, useState } from 'react'
import { executeGachaApi } from '../services/gachaApi'

/**
 * ガチャ機能を管理するカスタムフック
 * @returns {Object} ガチャの状態と関数
 */
export const useGacha = () => {
  const [result, setResult] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [history, setHistory] = useState([])

  /**
   * ガチャを実行する関数
   */
  const executeGacha = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    setResult(null)

    try {
      const data = await executeGachaApi()
      setResult(data.result)

      // 履歴に追加
      setHistory((prev) => [
        ...prev,
        {
          result: data.result,
          timestamp: new Date().toISOString(),
          id: Date.now(),
        },
      ])
    } catch (err) {
      console.error('ガチャ実行エラー:', err)
      setError(err.message || 'ガチャの実行に失敗しました')
    } finally {
      setIsLoading(false)
    }
  }, [])

  /**
   * 結果をリセットする関数
   */
  const resetResult = useCallback(() => {
    setResult(null)
    setError(null)
  }, [])

  /**
   * 履歴をクリアする関数
   */
  const clearHistory = useCallback(() => {
    setHistory([])
  }, [])

  /**
   * 統計情報を取得する関数
   */
  const getStatistics = useCallback(() => {
    if (history.length === 0) {
      return {
        total: 0,
        rankCounts: { S: 0, A: 0, B: 0, C: 0, D: 0 },
        rankPercentages: { S: 0, A: 0, B: 0, C: 0, D: 0 },
      }
    }

    const rankCounts = history.reduce(
      (acc, item) => {
        acc[item.result] = (acc[item.result] || 0) + 1
        return acc
      },
      { S: 0, A: 0, B: 0, C: 0, D: 0 }
    )

    const total = history.length
    const rankPercentages = Object.keys(rankCounts).reduce((acc, rank) => {
      acc[rank] = ((rankCounts[rank] / total) * 100).toFixed(1)
      return acc
    }, {})

    return {
      total,
      rankCounts,
      rankPercentages,
    }
  }, [history])

  return {
    // 状態
    result,
    isLoading,
    error,
    history,

    // 関数
    executeGacha,
    resetResult,
    clearHistory,
    getStatistics,
  }
}
