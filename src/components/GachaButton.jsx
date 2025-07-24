/**
 * ガチャを実行するボタンコンポーネント
 * @param {Object} props - コンポーネントのプロパティ
 * @param {Function} props.onClick - ボタンクリック時のハンドラー
 * @param {boolean} props.isLoading - ローディング状態
 * @param {boolean} props.disabled - ボタンの無効状態
 */
function GachaButton({ onClick, isLoading = false, disabled = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || isLoading}
      className={`
        relative px-8 py-4 text-lg font-bold text-white rounded-lg
        transform transition-all duration-200 ease-in-out
        ${
          disabled || isLoading
            ? 'bg-gray-400 cursor-not-allowed'
            : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 hover:scale-105 active:scale-95'
        }
        focus:outline-none focus:ring-4 focus:ring-purple-300
        shadow-lg hover:shadow-xl
      `}
    >
      {isLoading ? (
        <div className="flex items-center justify-center">
          <div className="mr-2 h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ガチャ実行中...
        </div>
      ) : (
        'ガチャを引く！'
      )}
    </button>
  )
}

export default GachaButton
