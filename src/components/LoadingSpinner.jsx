/**
 * ローディング状態を表示するコンポーネント
 * @param {Object} props - コンポーネントのプロパティ
 * @param {string} props.message - ローディングメッセージ
 * @param {string} props.size - サイズ（small, medium, large）
 * @param {string} props.color - 色（primary, secondary, success, warning, error）
 */
function LoadingSpinner({ 
  message = 'ローディング中...', 
  size = 'medium',
  color = 'primary' 
}) {
  // サイズに応じたクラス
  const sizeClasses = {
    small: 'h-4 w-4',
    medium: 'h-8 w-8',
    large: 'h-12 w-12',
  }

  // 色に応じたクラス
  const colorClasses = {
    primary: 'border-blue-500 border-t-transparent',
    secondary: 'border-gray-500 border-t-transparent',
    success: 'border-green-500 border-t-transparent',
    warning: 'border-yellow-500 border-t-transparent',
    error: 'border-red-500 border-t-transparent',
  }

  // テキストサイズ
  const textSizeClasses = {
    small: 'text-sm',
    medium: 'text-base',
    large: 'text-lg',
  }

  return (
    <div className="flex flex-col items-center justify-center space-y-2">
      <div
        className={`
          animate-spin rounded-full border-2
          ${sizeClasses[size]}
          ${colorClasses[color]}
        `}
        role="status"
        aria-label={message}
      />
      {message && (
        <p className={`text-gray-600 ${textSizeClasses[size]}`}>
          {message}
        </p>
      )}
    </div>
  )
}

/**
 * フルスクリーンローディングオーバーレイ
 * @param {Object} props - コンポーネントのプロパティ
 * @param {boolean} props.isVisible - 表示状態
 * @param {string} props.message - ローディングメッセージ
 */
export function LoadingOverlay({ isVisible, message = 'ローディング中...' }) {
  if (!isVisible) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 shadow-xl">
        <LoadingSpinner message={message} size="large" />
      </div>
    </div>
  )
}

/**
 * インラインローディング表示
 * @param {Object} props - コンポーネントのプロパティ
 * @param {boolean} props.isLoading - ローディング状態
 * @param {string} props.message - ローディングメッセージ
 * @param {React.ReactNode} props.children - ローディング中でない場合に表示するコンテンツ
 */
export function LoadingWrapper({ isLoading, message, children }) {
  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <LoadingSpinner message={message} />
      </div>
    )
  }

  return children
}

export default LoadingSpinner
