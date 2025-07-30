import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useGacha } from '../hooks/useGacha'
import * as gachaApi from '../services/gachaApi'

// gachaApiモジュールをモック化
vi.mock('../services/gachaApi')

describe('useGacha', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('初期状態が正しく設定される', () => {
    const { result } = renderHook(() => useGacha())

    expect(result.current.result).toBeNull()
    expect(result.current.isLoading).toBe(false)
    expect(result.current.error).toBeNull()
    expect(result.current.history).toEqual([])
  })

  it('ガチャ実行が成功する', async () => {
    const mockResult = { result: 'A' }
    vi.mocked(gachaApi.executeGachaApi).mockResolvedValueOnce(mockResult)

    const { result } = renderHook(() => useGacha())

    await act(async () => {
      await result.current.executeGacha()
    })

    expect(result.current.result).toBe('A')
    expect(result.current.isLoading).toBe(false)
    expect(result.current.error).toBeNull()
    expect(result.current.history).toHaveLength(1)
    expect(result.current.history[0].result).toBe('A')
  })

  it('ガチャ実行中はローディング状態になる', async () => {
    let resolvePromise
    const promise = new Promise((resolve) => {
      resolvePromise = resolve
    })
    vi.mocked(gachaApi.executeGachaApi).mockReturnValueOnce(promise)

    const { result } = renderHook(() => useGacha())

    act(() => {
      result.current.executeGacha()
    })

    expect(result.current.isLoading).toBe(true)
    expect(result.current.result).toBeNull()
    expect(result.current.error).toBeNull()

    await act(async () => {
      resolvePromise({ result: 'B' })
      await promise
    })

    expect(result.current.isLoading).toBe(false)
    expect(result.current.result).toBe('B')
  })

  it('エラーが正しく処理される', async () => {
    const errorMessage = 'ネットワークエラーが発生しました'
    vi.mocked(gachaApi.executeGachaApi).mockRejectedValueOnce(
      new Error(errorMessage)
    )

    const { result } = renderHook(() => useGacha())

    await act(async () => {
      await result.current.executeGacha()
    })

    expect(result.current.result).toBeNull()
    expect(result.current.isLoading).toBe(false)
    expect(result.current.error).toBe(errorMessage)
    expect(result.current.history).toHaveLength(0)
  })

  it('結果のリセットが正しく動作する', async () => {
    const mockResult = { result: 'S' }
    vi.mocked(gachaApi.executeGachaApi).mockResolvedValueOnce(mockResult)

    const { result } = renderHook(() => useGacha())

    await act(async () => {
      await result.current.executeGacha()
    })

    expect(result.current.result).toBe('S')

    act(() => {
      result.current.resetResult()
    })

    expect(result.current.result).toBeNull()
    expect(result.current.error).toBeNull()
  })

  it('履歴のクリアが正しく動作する', async () => {
    const mockResults = [{ result: 'A' }, { result: 'B' }, { result: 'C' }]

    for (const mockResult of mockResults) {
      vi.mocked(gachaApi.executeGachaApi).mockResolvedValueOnce(mockResult)
    }

    const { result } = renderHook(() => useGacha())

    for (let i = 0; i < mockResults.length; i++) {
      await act(async () => {
        await result.current.executeGacha()
      })
    }

    expect(result.current.history).toHaveLength(3)

    act(() => {
      result.current.clearHistory()
    })

    expect(result.current.history).toHaveLength(0)
  })

  it('統計情報が正しく計算される', async () => {
    const mockResults = [
      { result: 'S' },
      { result: 'A' },
      { result: 'A' },
      { result: 'B' },
      { result: 'C' },
    ]

    for (const mockResult of mockResults) {
      vi.mocked(gachaApi.executeGachaApi).mockResolvedValueOnce(mockResult)
    }

    const { result } = renderHook(() => useGacha())

    for (let i = 0; i < mockResults.length; i++) {
      await act(async () => {
        await result.current.executeGacha()
      })
    }

    const stats = result.current.getStatistics()

    expect(stats.total).toBe(5)
    expect(stats.rankCounts.S).toBe(1)
    expect(stats.rankCounts.A).toBe(2)
    expect(stats.rankCounts.B).toBe(1)
    expect(stats.rankCounts.C).toBe(1)
    expect(stats.rankCounts.D).toBe(0)
    expect(stats.rankPercentages.S).toBe('20.0')
    expect(stats.rankPercentages.A).toBe('40.0')
  })

  it('履歴が空の場合の統計情報', () => {
    const { result } = renderHook(() => useGacha())

    const stats = result.current.getStatistics()

    expect(stats.total).toBe(0)
    expect(stats.rankCounts).toEqual({ S: 0, A: 0, B: 0, C: 0, D: 0 })
    expect(stats.rankPercentages).toEqual({ S: 0, A: 0, B: 0, C: 0, D: 0 })
  })

  it('複数回の実行でローディング状態が正しく管理される', async () => {
    vi.mocked(gachaApi.executeGachaApi)
      .mockResolvedValueOnce({ result: 'A' })
      .mockResolvedValueOnce({ result: 'B' })

    const { result } = renderHook(() => useGacha())

    await act(async () => {
      await result.current.executeGacha()
    })

    expect(result.current.isLoading).toBe(false)
    expect(result.current.result).toBe('A')

    await act(async () => {
      await result.current.executeGacha()
    })

    expect(result.current.isLoading).toBe(false)
    expect(result.current.result).toBe('B')
    expect(result.current.history).toHaveLength(2)
  })
})
