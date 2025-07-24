import { useGacha } from '../hooks/useGacha'

/**
 * ガチャアプリのメインコンテナコンポーネント（シンプル版）
 */
function GachaContainer() {
  const { result, isLoading, error, executeGacha } = useGacha()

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
          <div className="text-center p-4 bg-gray-100 rounded">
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
