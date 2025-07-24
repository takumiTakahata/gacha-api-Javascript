import { useState } from 'react'
import GachaButton from './GachaButton'
import GachaResult from './GachaResult'

/**
 * ガチャアプリのメインコンテナコンポーネント
 * ガチャの状態管理とAPI呼び出しを担当
 */
function GachaContainer() {
  const [result, setResult] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  /**
   * ガチャAPIを呼び出す関数
   */
  const executeGacha = async () => {
    setIsLoading(true)
    setError(null)
    setResult(null)

    try {
      const response = await fetch('http://127.0.0.1:8000/gacha')
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json()
      
      // レスポンスの形式をチェック
      if (!data.result) {
        throw new Error('不正なレスポンス形式です')
      }
      
      // 有効なランクかチェック
      const validRanks = ['S', 'A', 'B', 'C', 'D']
      if (!validRanks.includes(data.result)) {
        throw new Error('不正なガチャ結果です')
      }
      
      setResult(data.result)
    } catch (err) {
      console.error('ガチャAPI呼び出しエラー:', err)
      setError(err.message || 'ガチャの実行に失敗しました')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 to-pink-100 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* ヘッダー */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            🎰 ガチャアプリ
          </h1>
          <p className="text-lg text-gray-600">
            運試しにガチャを引いてみよう！
          </p>
        </div>

        {/* ガチャボタン */}
        <div className="text-center mb-8">
          <GachaButton
            onClick={executeGacha}
            isLoading={isLoading}
            disabled={isLoading}
          />
        </div>

        {/* 結果表示 */}
        <GachaResult result={result} error={error} />

        {/* フッター */}
        <div className="mt-12 text-center text-sm text-gray-500">
          <p>各ランクの出現確率: S(5%) A(15%) B(25%) C(30%) D(25%)</p>
        </div>
      </div>
    </div>
  )
}

export default GachaContainer
