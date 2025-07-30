/**
 * ガチャAPI通信を担当するサービス
 */

// API設定
const API_CONFIG = {
  baseUrl: '/api', // プロキシ経由でアクセス
  timeout: 10000, // 10秒
  retryCount: 3,
  retryDelay: 1000, // 1秒
  enableMockFallback: true, // モックフォールバックを有効化
}

/**
 * HTTPリクエストのエラーを処理するカスタムエラークラス
 */
class GachaApiError extends Error {
  constructor(message, status = null, response = null) {
    super(message)
    this.name = 'GachaApiError'
    this.status = status
    this.response = response
  }
}

/**
 * 遅延処理のためのユーティリティ関数
 * @param {number} ms - 遅延時間（ミリ秒）
 * @returns {Promise} 遅延Promise
 */
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * タイムアウト付きfetch関数
 * @param {string} url - リクエストURL
 * @param {Object} options - fetchオプション
 * @param {number} timeout - タイムアウト時間（ミリ秒）
 * @returns {Promise<Response>} レスポンス
 */
const fetchWithTimeout = async (
  url,
  options = {},
  timeout = API_CONFIG.timeout
) => {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeout)

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    })
    clearTimeout(timeoutId)
    return response
  } catch (error) {
    clearTimeout(timeoutId)
    if (error.name === 'AbortError') {
      throw new GachaApiError('リクエストがタイムアウトしました')
    }
    throw error
  }
}

/**
 * リトライ機能付きAPI呼び出し
 * @param {Function} apiCall - API呼び出し関数
 * @param {number} retryCount - リトライ回数
 * @param {number} retryDelay - リトライ間隔（ミリ秒）
 * @returns {Promise} API呼び出し結果
 */
const withRetry = async (
  apiCall,
  retryCount = API_CONFIG.retryCount,
  retryDelay = API_CONFIG.retryDelay
) => {
  let lastError

  for (let attempt = 0; attempt <= retryCount; attempt++) {
    try {
      return await apiCall()
    } catch (error) {
      lastError = error

      // 最後の試行の場合はそのままエラーを投げる
      if (attempt === retryCount) {
        break
      }

      // 4xx エラーの場合はリトライしない
      if (error.status && error.status >= 400 && error.status < 500) {
        break
      }

      // リトライ前に少し待機
      await delay(retryDelay * (attempt + 1)) // 指数バックオフ
    }
  }

  throw lastError
}

/**
 * レスポンスバリデーション
 * @param {Object} data - レスポンスデータ
 * @returns {boolean} バリデーション結果
 */
const validateGachaResponse = (data) => {
  // 必須フィールドのチェック
  if (!data || typeof data !== 'object') {
    return false
  }

  // resultフィールドの存在チェック
  if (!Object.hasOwn(data, 'result')) {
    return false
  }

  // 有効なランクかチェック
  const validRanks = ['S', 'A', 'B', 'C', 'D']
  if (!validRanks.includes(data.result)) {
    return false
  }

  return true
}

/**
 * モックガチャ結果を生成する関数
 * @returns {Object} モックガチャ結果
 */
const generateMockResult = () => {
  const ranks = ['S', 'A', 'B', 'C', 'D']
  const weights = [5, 15, 25, 30, 25] // 確率重み

  let random = Math.random() * 100
  for (let i = 0; i < ranks.length; i++) {
    random -= weights[i]
    if (random <= 0) {
      return { result: ranks[i] }
    }
  }
  return { result: 'D' } // フォールバック
}

/**
 * ガチャAPIを呼び出す関数
 * @returns {Promise<Object>} ガチャ結果 { result: string }
 * @throws {GachaApiError} API呼び出しエラー
 */
export const executeGachaApi = async () => {
  const apiCall = async () => {
    try {
      const response = await fetchWithTimeout(`${API_CONFIG.baseUrl}/gacha`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
      })

      // HTTPステータスコードのチェック
      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`

        // ステータスコード別のエラーメッセージ
        switch (response.status) {
          case 400:
            errorMessage = '不正なリクエストです'
            break
          case 404:
            errorMessage = 'ガチャAPIが見つかりません'
            break
          case 500:
            errorMessage = 'サーバーエラーが発生しました'
            break
          case 503:
            errorMessage = 'サービスが一時的に利用できません'
            break
        }

        throw new GachaApiError(errorMessage, response.status, response)
      }

      // レスポンスのJSONパース
      let data
      try {
        data = await response.json()
      } catch (_parseError) {
        throw new GachaApiError(
          'レスポンスの解析に失敗しました',
          response.status,
          response
        )
      }

      // レスポンスバリデーション
      if (!validateGachaResponse(data)) {
        throw new GachaApiError(
          '不正なレスポンス形式です',
          response.status,
          response
        )
      }

      return data
    } catch (error) {
      // モックフォールバック機能
      if (
        API_CONFIG.enableMockFallback &&
        error instanceof TypeError &&
        error.message.includes('fetch')
      ) {
        console.warn(
          'API接続に失敗しました。モックデータを使用します:',
          error.message
        )
        await delay(1000) // 1秒待機してリアルなレスポンス時間をシミュレート
        return generateMockResult()
      }

      // ネットワークエラーの場合
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new GachaApiError(
          'ネットワークエラーが発生しました。接続を確認してください。'
        )
      }

      // 既にGachaApiErrorの場合はそのまま再投げ
      if (error instanceof GachaApiError) {
        throw error
      }

      // その他のエラー
      throw new GachaApiError('予期しないエラーが発生しました', null, null)
    }
  }

  return withRetry(apiCall)
}

/**
 * APIの健全性チェック
 * @returns {Promise<boolean>} APIが利用可能かどうか
 */
export const checkApiHealth = async () => {
  try {
    const response = await fetchWithTimeout(
      `${API_CONFIG.baseUrl}/health`,
      {
        method: 'GET',
      },
      5000
    ) // 5秒タイムアウト

    return response.ok
  } catch (_error) {
    return false
  }
}

/**
 * API設定を取得
 * @returns {Object} API設定
 */
export const getApiConfig = () => ({ ...API_CONFIG })

/**
 * API設定を更新（テスト用）
 * @param {Object} newConfig - 新しい設定
 */
export const updateApiConfig = (newConfig) => {
  Object.assign(API_CONFIG, newConfig)
}
