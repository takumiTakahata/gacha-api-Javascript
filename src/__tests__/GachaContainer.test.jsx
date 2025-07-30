import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import GachaContainer from '../components/GachaContainer'
import { executeGachaApi } from '../services/gachaApi'

// gachaApiをモック化
vi.mock('../services/gachaApi', () => ({
  executeGachaApi: vi.fn(),
}))

describe('GachaContainer 統合テスト', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('初期状態が正しく表示される', () => {
    render(<GachaContainer />)

    expect(screen.getByText('ガチャアプリ')).toBeInTheDocument()
    expect(screen.getByText('ガチャを引く')).toBeInTheDocument()
    expect(screen.getByText('ガチャボタンを押してください')).toBeInTheDocument()
  })

  it('ガチャ実行が成功して結果が表示される', async () => {
    const mockResult = { result: 'S' }
    vi.mocked(executeGachaApi).mockResolvedValueOnce(mockResult)

    render(<GachaContainer />)

    const button = screen.getByText('ガチャを引く')
    fireEvent.click(button)

    // 結果の表示を待つ
    await waitFor(() => {
      expect(screen.getByText('Sランク')).toBeInTheDocument()
    })

    expect(screen.getByText('おめでとうございます！')).toBeInTheDocument()
  })

  it('各グレードが適切な色で表示される', async () => {
    const grades = ['S', 'A', 'B', 'C', 'D']

    for (const grade of grades) {
      // モックをグレード別に設定
      vi.mocked(executeGachaApi).mockResolvedValueOnce({ result: grade })

      render(<GachaContainer />)

      const button = screen.getByText('ガチャを引く')
      fireEvent.click(button)

      // 結果の表示を待つ
      await waitFor(() => {
        expect(screen.getByText(`${grade}ランク`)).toBeInTheDocument()
      })

      const resultDiv = screen.getByText(`${grade}ランク`)

      // グレードに応じた色クラスをテスト
      switch (grade) {
        case 'S':
          expect(resultDiv).toHaveClass('text-yellow-500')
          break
        case 'A':
          expect(resultDiv).toHaveClass('text-red-500')
          break
        case 'B':
          expect(resultDiv).toHaveClass('text-blue-500')
          break
        case 'C':
          expect(resultDiv).toHaveClass('text-green-500')
          break
        case 'D':
          expect(resultDiv).toHaveClass('text-gray-500')
          break
      }

      cleanup()
    }
  })

  it('エラーが発生した場合にエラーメッセージが表示される', async () => {
    const errorMessage = 'ネットワークエラーが発生しました'
    vi.mocked(executeGachaApi).mockRejectedValueOnce(new Error(errorMessage))

    render(<GachaContainer />)

    const button = screen.getByText('ガチャを引く')
    fireEvent.click(button)

    // エラーメッセージの表示を待つ
    await waitFor(() => {
      expect(screen.getByText(`エラー: ${errorMessage}`)).toBeInTheDocument()
    })
  })

  it('ローディング中はボタンが無効化される', async () => {
    let resolvePromise
    const promise = new Promise((resolve) => {
      resolvePromise = resolve
    })
    vi.mocked(executeGachaApi).mockReturnValueOnce(promise)

    render(<GachaContainer />)

    const button = screen.getByRole('button')
    fireEvent.click(button)

    expect(button).toBeDisabled()
    expect(screen.getByText('ガチャ実行中...')).toBeInTheDocument()

    // プロミスを解決
    resolvePromise('A')
    await promise

    await waitFor(() => {
      expect(button).not.toBeDisabled()
    })
  })

  it('複数回のガチャ実行が正しく動作する', async () => {
    const mockResults = ['A', 'B', 'S']

    render(<GachaContainer />)

    for (let i = 0; i < mockResults.length; i++) {
      vi.mocked(executeGachaApi).mockResolvedValueOnce({
        result: mockResults[i],
      })

      const _button = screen.getByText(/ガチャを引く|ガチャ実行中.../)

      // ボタンが有効になるまで待機
      await waitFor(() => {
        expect(screen.getByText('ガチャを引く')).toBeInTheDocument()
      })

      fireEvent.click(screen.getByText('ガチャを引く'))

      // 結果が表示されるまで待機
      await waitFor(() => {
        expect(screen.getByText(`${mockResults[i]}ランク`)).toBeInTheDocument()
      })
    }

    // 最後の結果が表示されていることを確認
    expect(screen.getByText('Sランク')).toBeInTheDocument()
  })

  it('エラー後に正常な実行ができる', async () => {
    const errorMessage = 'テストエラー'
    vi.mocked(executeGachaApi).mockRejectedValueOnce(new Error(errorMessage))

    render(<GachaContainer />)

    // 最初のガチャでエラー
    const button = screen.getByText('ガチャを引く')
    fireEvent.click(button)

    await waitFor(() => {
      expect(screen.getByText(`エラー: ${errorMessage}`)).toBeInTheDocument()
    })

    // 2回目のガチャで成功
    const mockResult = { result: 'A' }
    vi.mocked(executeGachaApi).mockResolvedValueOnce(mockResult)

    fireEvent.click(screen.getByText('ガチャを引く'))

    await waitFor(() => {
      expect(screen.getByText('Aランク')).toBeInTheDocument()
    })

    // エラーメッセージが消えていることを確認
    expect(
      screen.queryByText(`エラー: ${errorMessage}`)
    ).not.toBeInTheDocument()
  })

  it('レスポンシブデザインのクラスが適用される', () => {
    render(<GachaContainer />)

    // コンテナーの外側div（最上位）のクラスをテスト
    const outerContainer = screen
      .getByText('ガチャアプリ')
      .closest('div').parentElement
    expect(outerContainer).toHaveClass(
      'min-h-screen',
      'flex',
      'items-center',
      'justify-center'
    )

    // 内側のコンテナーのクラスをテスト
    const innerContainer = screen.getByText('ガチャアプリ').closest('div')
    expect(innerContainer).toHaveClass(
      'w-full',
      'max-w-md',
      'bg-white',
      'rounded-lg',
      'shadow-md'
    )
  })
})
