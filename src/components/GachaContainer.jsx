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
        return 'text-yellow-500 bg-gradient-to-r from-yellow-100 to-yellow-200' // 金色
      case 'A':
        return 'text-red-500 bg-gradient-to-r from-red-100 to-red-200' // 赤色
      case 'B':
        return 'text-blue-500 bg-gradient-to-r from-blue-100 to-blue-200' // 青色
      case 'C':
        return 'text-green-500 bg-gradient-to-r from-green-100 to-green-200' // 緑色
      case 'D':
        return 'text-gray-500 bg-gradient-to-r from-gray-100 to-gray-200' // 灰色
      default:
        return 'text-gray-500 bg-gray-100'
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="w-full max-w-md p-6 bg-white rounded-lg shadow-md">
        <h1 className="text-2xl font-bold text-center mb-6">ガチャアプリ</h1>
        
        <div className="text-center mb-6">
          <button
            onClick={executeGacha}
            disabled={isLoading}
            className={`
              px-6 py-3 rounded-lg font-medium
              ${isLoading 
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
          <div className={`text-center p-4 rounded ${getGradeColor(result)}`}>
            <div className="text-3xl font-bold mb-2">{result}ランク</div>
            <div className="text-gray-600">おめでとうございます！</div>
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
