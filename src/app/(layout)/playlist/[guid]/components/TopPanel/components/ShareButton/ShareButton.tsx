import useInnerPlaylist from '@/app/(layout)/playlist/[guid]/hooks/useInnerPlaylist'
import SmartPortalMenuItem from '@/common/components/SmartPortalMenuItem/SmartPortalMenuItem'
import { useDownSize } from '@/common/hooks/useDownSize'
import { Button } from '@/common/ui/Button'

import { getRouteUrlWithParams } from '@/routes/tech/transformer.tech'
import { Share } from '@mui/icons-material'
import { useSnackbar } from 'notistack'
import { useMemo } from 'react'
import { useTranslations } from 'next-intl'

export default function ShareButton() {
	const { guid, title, save } = useInnerPlaylist()
	const url = useMemo(() => getRouteUrlWithParams('playlist', { guid }), [guid])
	const t = useTranslations('playlist')
	const tErrors = useTranslations('errors')

	const { enqueueSnackbar } = useSnackbar()

	const isSmall = useDownSize('md')

	const onShare = async () => {
		await save()

		// The share sheet when there is one, the clipboard only otherwise. Doing
		// both made `clipboard.writeText` reject while the sheet was open and still
		// said "link copied".
		if (navigator.share) {
			try {
				await navigator.share({ title: title + ' - Playlist', url })
				return
			} catch (e) {
				// the user dismissed the share sheet — nothing to report
				if (e instanceof Error && e.name === 'AbortError') return
				// the browser refused to open it (Safari does when `save` took too
				// long after the click) — try the clipboard instead
			}
		}

		try {
			await navigator.clipboard.writeText(url)
			enqueueSnackbar(t('linkCopiedToClipboard'), {})
		} catch (e) {
			console.error('Unable to copy to clipboard', e)
			enqueueSnackbar(tErrors('serverError'), { variant: 'error' })
		}
	}

	return isSmall ? (
		<>
			<SmartPortalMenuItem
				title={t('share')}
				icon={<Share />}
				onClick={onShare}
			/>
		</>
	) : (
		<Button
			endIcon={<Share />}
			color="secondary"
			size={'small'}
			onClick={onShare}
		>
			{t('share')}
		</Button>
	)
}