import { act, renderHook } from '@testing-library/react'
import { useLocalStorage } from './useLocalStorage'

describe('useLocalStorage', () => {
	afterEach(() => {
		window.localStorage.clear()
	})

	it('stores and reads values when storage is available', () => {
		const { result } = renderHook(() => useLocalStorage<number>('count'))

		act(() => result.current.set(5))

		expect(window.localStorage.getItem('count')).toBe('5')
		expect(result.current.value).toBe(5)
	})

	describe('when the browser blocks storage access', () => {
		const originalDescriptor = Object.getOwnPropertyDescriptor(
			window,
			'localStorage'
		)

		beforeEach(() => {
			// Mirrors iOS Safari with blocked site data: reading the global throws.
			Object.defineProperty(window, 'localStorage', {
				configurable: true,
				get() {
					throw new DOMException('The operation is insecure.', 'SecurityError')
				},
			})
		})

		afterEach(() => {
			if (originalDescriptor) {
				Object.defineProperty(window, 'localStorage', originalDescriptor)
			}
		})

		it('does not throw while rendering and falls back to undefined', () => {
			const { result } = renderHook(() => useLocalStorage<number>('count'))

			expect(result.current.value).toBeUndefined()
		})

		it('keeps the in-memory value on set and does not throw on remove', () => {
			const { result } = renderHook(() => useLocalStorage<number>('count'))

			expect(() => act(() => result.current.set(7))).not.toThrow()
			expect(result.current.value).toBe(7)
			expect(() => act(() => result.current.remove())).not.toThrow()
		})
	})
})
