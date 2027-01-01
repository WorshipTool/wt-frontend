import { act, fireEvent, render, screen } from '@testing-library/react'
import { AxiosError } from 'axios'
import AddToPlaylistMenuItem from './AddToPlaylistMenuItem'

const remove = jest.fn()
const isIn = jest.fn()
const enqueueSnackbar = jest.fn()

jest.mock('../../../../../../../../hooks/playlist/usePlaylistsGeneral', () => ({
	__esModule: true,
	default: () => ({
		addVariantToPlaylist: jest.fn(),
		removeVariantFromPlaylist: remove,
		isVariantInPlaylist: isIn,
	}),
}))
jest.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar }) }))
jest.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }))
jest.mock('../../../../../../../../common/ui', () => ({
	Box: ({ children }: any) => <div>{children}</div>,
	CircularProgress: () => <span>loading</span>,
}))
jest.mock('../../../../../../../../common/components/Menu/SelectPlaylistMenu/PlaylistMenuItem', () => ({
	__esModule: true,
	default: ({ title, icon, onClick }: any) => (
		<div>
			<button onClick={onClick}>{title}</button>
			{icon}
		</div>
	),
}))

const failWith = (status: number) =>
	new AxiosError('fail', undefined, undefined, undefined, { status } as any)

const clickItem = async () => {
	render(
		<AddToPlaylistMenuItem
			variant={{ packGuid: 'pack' } as any}
			guid={'playlist' as any}
			title="My playlist"
		/>
	)
	await act(async () => {})
	await act(async () => {
		fireEvent.click(screen.getByText('My playlist'))
	})
}

describe('AddToPlaylistMenuItem', () => {
	beforeEach(() => {
		jest.clearAllMocks()
		jest.spyOn(console, 'error').mockImplementation(() => {})
		isIn.mockResolvedValue(true)
	})

	it('treats a 404 on removal as already removed and refreshes', async () => {
		remove.mockRejectedValue(failWith(404))
		await clickItem()

		expect(remove).toHaveBeenCalledTimes(1)
		expect(isIn).toHaveBeenCalledTimes(2)
		expect(enqueueSnackbar).not.toHaveBeenCalled()
		expect(screen.queryByText('loading')).toBeNull()
	})

	it('reports other failures and stops the spinner', async () => {
		remove.mockRejectedValue(failWith(500))
		await clickItem()

		expect(enqueueSnackbar).toHaveBeenCalledWith('serverError', {
			variant: 'error',
		})
		expect(screen.queryByText('loading')).toBeNull()
	})
})
