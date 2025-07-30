import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import GachaButton from '../components/GachaButton'

describe('GachaButton', () => {
  it('デフォルト状態で正しくレンダリングされる', () => {
    render(<GachaButton onClick={() => {}} />)
    
    const button = screen.getByRole('button')
    expect(button).toBeInTheDocument()
    expect(button).toHaveTextContent('ガチャを引く！')
    expect(button).not.toBeDisabled()
  })

  it('ローディング状態が正しく表示される', () => {
    render(<GachaButton onClick={() => {}} isLoading={true} />)
    
    const button = screen.getByRole('button')
    expect(button).toHaveTextContent('ガチャ実行中...')
    expect(button).toBeDisabled()
  })

  it('disabled状態が正しく適用される', () => {
    render(<GachaButton onClick={() => {}} disabled={true} />)
    
    const button = screen.getByRole('button')
    expect(button).toBeDisabled()
  })

  it('クリックイベントが正しく呼ばれる', () => {
    const mockOnClick = vi.fn()
    render(<GachaButton onClick={mockOnClick} />)
    
    const button = screen.getByRole('button')
    fireEvent.click(button)
    
    expect(mockOnClick).toHaveBeenCalledTimes(1)
  })

  it('ローディング中はクリックできない', () => {
    const mockOnClick = vi.fn()
    render(<GachaButton onClick={mockOnClick} isLoading={true} />)
    
    const button = screen.getByRole('button')
    fireEvent.click(button)
    
    expect(mockOnClick).not.toHaveBeenCalled()
  })

  it('disabled状態ではクリックできない', () => {
    const mockOnClick = vi.fn()
    render(<GachaButton onClick={mockOnClick} disabled={true} />)
    
    const button = screen.getByRole('button')
    fireEvent.click(button)
    
    expect(mockOnClick).not.toHaveBeenCalled()
  })

  it('適切なCSSクラスが適用される', () => {
    render(<GachaButton onClick={() => {}} />)
    
    const button = screen.getByRole('button')
    expect(button).toHaveClass('px-8', 'py-4', 'text-lg', 'font-bold')
  })

  it('ローディング状態で適切なCSSクラスが適用される', () => {
    render(<GachaButton onClick={() => {}} isLoading={true} />)
    
    const button = screen.getByRole('button')
    expect(button).toHaveClass('bg-gray-400', 'cursor-not-allowed')
  })
})
