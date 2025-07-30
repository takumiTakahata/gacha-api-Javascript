import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { executeGachaApi, checkApiHealth, getApiConfig, updateApiConfig } from '../services/gachaApi'

// fetchのモック
const mockFetch = vi.fn()
global.fetch = mockFetch

describe('gachaApi', () => {
  beforeEach(() => {
    mockFetch.mockClear()
    // API設定を初期状態にリセット
    updateApiConfig({
      baseUrl: '/api',
      timeout: 10000,
      retryCount: 3,
      retryDelay: 1000,
      enableMockFallback: true,
    })
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('executeGachaApi', () => {
    it('正常なレスポンスを正しく処理する', async () => {
      const mockResponse = { result: 'A' }
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      })

      const result = await executeGachaApi()
      expect(result).toEqual(mockResponse)
      expect(mockFetch).toHaveBeenCalledWith('/api/gacha', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        signal: expect.any(AbortSignal),
      })
    })

    it('すべての有効なランクを正しく処理する', async () => {
      const validRanks = ['S', 'A', 'B', 'C', 'D']
      
      for (const rank of validRanks) {
        mockFetch.mockResolvedValueOnce({
          ok: true,
          json: async () => ({ result: rank }),
        })

        const result = await executeGachaApi()
        expect(result.result).toBe(rank)
      }
    })

    it('HTTPエラーステータスを正しく処理する', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
      })

      await expect(executeGachaApi()).rejects.toThrow('ガチャAPIが見つかりません')
    })

    it('不正なレスポンス形式をエラーとして処理する', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ invalid: 'response' }),
      })

      await expect(executeGachaApi()).rejects.toThrow('不正なレスポンス形式です')
    })

    it('無効なランクをエラーとして処理する', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ result: 'X' }),
      })

      await expect(executeGachaApi()).rejects.toThrow('不正なレスポンス形式です')
    })

    it('JSONパースエラーを正しく処理する', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => {
          throw new Error('Invalid JSON')
        },
      })

      await expect(executeGachaApi()).rejects.toThrow('レスポンスの解析に失敗しました')
    })

    it('ネットワークエラーでモックフォールバックが動作する', async () => {
      // enableMockFallbackが有効な場合
      updateApiConfig({ enableMockFallback: true })
      
      mockFetch.mockRejectedValueOnce(new TypeError('Failed to fetch'))

      const result = await executeGachaApi()
      expect(result).toHaveProperty('result')
      expect(['S', 'A', 'B', 'C', 'D']).toContain(result.result)
    })

    it('モックフォールバック無効時はネットワークエラーを投げる', async () => {
      updateApiConfig({ enableMockFallback: false })
      
      mockFetch.mockRejectedValueOnce(new TypeError('Failed to fetch'))

      await expect(executeGachaApi()).rejects.toThrow('ネットワークエラーが発生しました')
    })
  })

  describe('checkApiHealth', () => {
    it('APIが正常な場合trueを返す', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
      })

      const result = await checkApiHealth()
      expect(result).toBe(true)
    })

    it('APIエラーの場合falseを返す', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
      })

      const result = await checkApiHealth()
      expect(result).toBe(false)
    })

    it('ネットワークエラーの場合falseを返す', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'))

      const result = await checkApiHealth()
      expect(result).toBe(false)
    })
  })

  describe('getApiConfig', () => {
    it('API設定を正しく返す', () => {
      const config = getApiConfig()
      expect(config).toHaveProperty('baseUrl')
      expect(config).toHaveProperty('timeout')
      expect(config).toHaveProperty('retryCount')
    })

    it('設定オブジェクトのコピーを返す（参照ではない）', () => {
      const config1 = getApiConfig()
      const config2 = getApiConfig()
      expect(config1).not.toBe(config2)
      expect(config1).toEqual(config2)
    })
  })

  describe('updateApiConfig', () => {
    it('API設定を正しく更新する', () => {
      const newConfig = { baseUrl: '/new-api', timeout: 5000 }
      updateApiConfig(newConfig)
      
      const config = getApiConfig()
      expect(config.baseUrl).toBe('/new-api')
      expect(config.timeout).toBe(5000)
    })
  })
})
