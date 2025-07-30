import { useGacha } from '../hooks/useGacha'

/**
 * ガチャアプリのメインコンテナコンポーネント（シンプル版）
 */
function GachaContainer() {
  const { result, isLoading, error, executeGacha } = useGacha()

  /**
   * グレードに応じた色クラスを取得
   * @param {string} grade - ガチャ結果のグレード
   * @returns {string} TailwindCSSのクラス名
   */
  const getGradeColor = (grade) => {
    switch (grade) {
      case 'S':
        return 'text-yellow-700' // 金色（より濃く）
      case 'A':
        return 'text-red-700' // 赤色（より濃く）
      case 'B':
        return 'text-blue-700' // 青色（より濃く）
      case 'C':
        return 'text-green-700' // 緑色（より濃く）
      case 'D':
        return 'text-gray-700' // 灰色（より濃く）
      default:
        return 'text-gray-700'
    }
  }

  /**
   * グレードに応じた背景色クラスを取得
   * @param {string} grade - ガチャ結果のグレード
   * @returns {string} TailwindCSSのクラス名
   */
  const getGradeBackground = (grade) => {
    switch (grade) {
      case 'S':
        return 'bg-gradient-to-br from-yellow-200 via-yellow-300 to-amber-200 border-yellow-400' // 金色背景
      case 'A':
        return 'bg-gradient-to-br from-red-200 via-red-300 to-pink-200 border-red-400' // 赤色背景
      case 'B':
        return 'bg-gradient-to-br from-blue-200 via-blue-300 to-sky-200 border-blue-400' // 青色背景
      case 'C':
        return 'bg-gradient-to-br from-green-200 via-green-300 to-emerald-200 border-green-400' // 緑色背景
      case 'D':
        return 'bg-gradient-to-br from-gray-200 via-gray-300 to-slate-200 border-gray-400' // 灰色背景
      default:
        return 'bg-gradient-to-br from-gray-200 via-gray-300 to-slate-200 border-gray-400'
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="w-full max-w-md p-6 bg-white rounded-lg shadow-md">
        <h1 className="text-2xl font-bold text-center mb-6">ガチャアプリ</h1>

        <div className="text-center mb-6">
          <button
            type="button"
            onClick={executeGacha}
            disabled={isLoading}
            className={`
              px-6 py-3 rounded-lg font-medium
              ${
                isLoading
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-blue-500 hover:bg-blue-600 text-white'
              }
            `}
          >
            {isLoading ? 'ガチャ実行中...' : 'ガチャを引く'}
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
            エラー: {error}
          </div>
        )}

        {result && (
          <div
            className={`text-center p-8 rounded-xl border-4 shadow-xl ${getGradeBackground(result)}`}
          >
            <div
              className={`text-6xl font-black mb-4 ${getGradeColor(result)} drop-shadow-2xl`}
            >
              {result}ランク
            </div>
            <div className="text-gray-800 text-xl font-bold mb-2">
              おめでとうございます！
            </div>
            {result === 'S' && (
              <div className="mt-3 text-yellow-700 text-lg font-black animate-bounce">
                ✨ 最高レア！素晴らしい運の持ち主ですね！ ✨
              </div>
            )}
            {result === 'A' && (
              <div className="mt-3 text-red-700 text-lg font-bold">
                🔥 高レア獲得！すばらしい結果です！ 🔥
              </div>
            )}
          </div>
        )}

        {!result && !error && !isLoading && (
          <div className="text-center text-gray-500">
            ガチャボタンを押してください
          </div>
        )}
      </div>
    </div>
  )
}

export default GachaContainer
