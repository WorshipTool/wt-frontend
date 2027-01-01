import { act, fireEvent, render, screen } from '@testing-library/react'
import ShareButton from './ShareButton'

const enqueueSnackbar = jest.fn()
const share = jest.fn()
const writeText = jest.fn()

jest.mock('../../../../hooks/useInnerPlaylist', () => ({
	__esModule: true,
	default: () => ({ guid: 'guid', title: 'Title', save: async () => {} }),
}))
jest.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar }) }))
jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }))
jest.mock('../../../../../../../../common/hooks/useDownSize', () => ({
	useDownSize: () => false,
}))
jest.mock('../../../../../../../../common/ui/Button', () => ({
	Button: ({ children, onClick }: any) => (
		<button onClick={onClick}>{children}</button>
	),
}))
jest.mock(
	'../../../../../../../../common/components/SmartPortalMenuItem/SmartPortalMenuItem',
	() => ({ __esModule: true, default: () => null })
)
jest.mock('../../../../../../../../routes/tech/transformer.tech', () => ({
	getRouteUrlWithParams: () => 'https://example.com/playlist',
}))

const named = (name: string) => Object.assign(new Error(name), { name })

const clickShare = async () => {
	render(<ShareButton />)
	await act(async () => {
		fireEvent.click(screen.getByText('share'))
	})
}

describe('ShareButton', () => {
	beforeEach(() => {
		jest.resetAllMocks()
		jest.spyOn(console, 'error').mockImplementation(() => {})
		Object.assign(navigator, { share, clipboard: { writeText } })
	})

	it('does not copy when the user dismisses the share sheet', async () => {
		share.mockRejectedValue(named('AbortError'))
		await clickShare()

		expect(writeText).not.toHaveBeenCalled()
		expect(enqueueSnackbar).not.toHaveBeenCalled()
	})

	it('copies the link when the browser refuses the share sheet', async () => {
		share.mockRejectedValue(named('NotAllowedError'))
		await clickShare()

		expect(enqueueSnackbar).toHaveBeenCalledWith('linkCopiedToClipboard', {})
	})

	it('reports an error when the copy is refused too', async () => {
		share.mockRejectedValue(named('NotAllowedError'))
		writeText.mockRejectedValue(named('NotAllowedError'))
		await clickShare()

		expect(enqueueSnackbar).toHaveBeenCalledTimes(1)
		expect(enqueueSnackbar).toHaveBeenCalledWith('serverError', {
			variant: 'error',
		})
	})
})
