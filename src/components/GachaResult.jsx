/**
 * ガチャ結果を表示するコンポーネント
 * @param {Object} props - コンポーネントのプロパティ
 * @param {string|null} props.result - ガチャの結果（S, A, B, C, D）
 * @param {string|null} props.error - エラーメッセージ
 */
function GachaResult({ result, error }) {
  // 結果に応じたスタイルを取得
  const getResultStyle = (rank) => {
    const baseStyle = 'text-6xl font-bold mb-4 animate-bounce'
    switch (rank) {
      case 'S':
        return `${baseStyle} text-yellow-400 drop-shadow-lg`
      case 'A':
        return `${baseStyle} text-red-400 drop-shadow-lg`
      case 'B':
        return `${baseStyle} text-blue-400 drop-shadow-lg`
      case 'C':
        return `${baseStyle} text-green-400 drop-shadow-lg`
      case 'D':
        return `${baseStyle} text-gray-400 drop-shadow-lg`
      default:
        return baseStyle
    }
  }

  // 結果に応じた背景グラデーションを取得
  const getBackgroundStyle = (rank) => {
    switch (rank) {
      case 'S':
        return 'bg-gradient-to-r from-yellow-100 to-yellow-200'
      case 'A':
        return 'bg-gradient-to-r from-red-100 to-red-200'
      case 'B':
        return 'bg-gradient-to-r from-blue-100 to-blue-200'
      case 'C':
        return 'bg-gradient-to-r from-green-100 to-green-200'
      case 'D':
        return 'bg-gradient-to-r from-gray-100 to-gray-200'
      default:
        return 'bg-white'
    }
  }

  // エラー表示
  if (error) {
    return (
      <div className="mt-8 p-6 bg-red-100 border border-red-300 rounded-lg">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <svg
              className="h-5 w-5 text-red-400"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-label="エラーアイコン"
            >
              <title>エラーアイコン</title>
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">
              エラーが発生しました
            </h3>
            <div className="mt-2 text-sm text-red-700">
              <p>{error}</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // 結果表示
  if (result) {
    return (
      <div
        className={`mt-8 p-8 rounded-lg border-2 border-gray-200 ${getBackgroundStyle(result)}`}
      >
        <div className="text-center">
          <div className={getResultStyle(result)}>{result}ランク</div>
          <p className="text-lg text-gray-700 mb-4">おめでとうございます！</p>
          <div className="text-sm text-gray-600">
            {result === 'S' && '✨ 最高レア！素晴らしい運の持ち主ですね！'}
            {result === 'A' && '🌟 高レア獲得！とても運が良いです！'}
            {result === 'B' && '⭐ 中レア！なかなかの運ですね！'}
            {result === 'C' && '💫 普通レア！まずまずです！'}
            {result === 'D' && '🔹 通常レア！次はもっと良いものを！'}
          </div>
        </div>
      </div>
    )
  }

  // 初期状態（結果もエラーもない場合）
  return (
    <div className="mt-8 p-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
      <div className="text-center text-gray-500">
        <div className="text-4xl mb-4">🎲</div>
        <p>ガチャボタンを押して結果を見よう！</p>
      </div>
    </div>
  )
}

export default GachaResult
