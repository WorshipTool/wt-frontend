import '@testing-library/jest-dom'
import { act, fireEvent, render, screen } from '@testing-library/react'
import React from 'react'
import { Link } from './Link'

// Link's providers and helpers are incidental to what is tested here. Paths
// are relative: jest.mock does not resolve the `@/` alias in this setup.
jest.mock('next/navigation', () => ({
	useRouter: () => ({ push: jest.fn() }),
}))
jest.mock('../../../routes/subdomains/SubdomainPathnameAliasProvider', () => ({
	__esModule: true,
	default: () => ({ aliases: [] }),
}))
jest.mock('../../../hooks/pwa/useIsStandalonePwa', () => ({
	useIsStandalonePwa: () => false,
}))
jest.mock('../../../routes/tech/transformer.tech', () => ({
	getComplexReplacedUrlWithParams: () => '/song',
}))
jest.mock('../../../common/ui/Link/useOutsideBlocker', () => ({
	useOutsideBlockerLinkCheck: () => false,
}))
jest.mock('../../../common/ui/Link/BlockLinkPopup', () => ({
	__esModule: true,
	default: () => null,
}))
jest.mock('../../../common/ui/Box', () => ({
	Box: ({ children, onClick }: any) => <div onClick={onClick}>{children}</div>,
}))
jest.mock('../../../routes', () => ({ routesPaths: { home: '/' } }))

const renderLinks = (count: number, onRender: () => void) => {
	const Child = ({ i }: { i: number }) => {
		onRender()
		return <span>song {i}</span>
	}
	return render(
		<>
			{Array.from({ length: count }, (_, i) => (
				<Link key={i} to="home" params={{ hledat: undefined }} onlyWithShift>
					<Child i={i} />
				</Link>
			))}
		</>,
	)
}

describe('Link onlyWithShift', () => {
	let openSpy: jest.SpyInstance

	beforeEach(() => {
		openSpy = jest.spyOn(window, 'open').mockImplementation(() => null)
	})
	afterEach(() => openSpy.mockRestore())

	it('does not re-render (or remount) its children when a modifier key is pressed', () => {
		const onRender = jest.fn()
		renderLinks(80, onRender)
		onRender.mockClear()

		for (const key of ['Meta', 'Control', 'Shift', 'Alt']) {
			act(() => {
				fireEvent.keyDown(document, { key })
			})
			act(() => {
				fireEvent.keyUp(document, { key })
			})
		}

		expect(onRender).not.toHaveBeenCalled()
	})

	it('renders no anchor, so a plain click stays with the children', () => {
		renderLinks(1, () => {})
		fireEvent.click(screen.getByText('song 0'))

		expect(document.querySelector('a')).toBeNull()
		expect(openSpy).not.toHaveBeenCalled()
	})

	it.each(['metaKey', 'ctrlKey', 'shiftKey', 'altKey'])(
		'opens the target in a new tab on %s+click',
		(modifier) => {
			renderLinks(1, () => {})
			fireEvent.click(screen.getByText('song 0'), { [modifier]: true })

			expect(openSpy).toHaveBeenCalledTimes(1)
			expect(openSpy.mock.calls[0][1]).toBe('_blank')
		},
	)
})
