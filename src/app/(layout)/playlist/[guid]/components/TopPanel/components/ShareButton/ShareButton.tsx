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

	const { enqueueSnackbar } = useSnackbar()

	const isSmall = useDownSize('md')

	const onShare = async () => {
		await save()
		// Native share sheet when there is one; only fall back to the clipboard
		// otherwise. The clipboard write rejects once the share sheet takes focus.
		if (navigator.share) {
			try {
				await navigator.share({
					title: title + ' - Playlist',
					url: url,
				})
			} catch {
				// the user dismissed the share sheet — nothing to report
			}
			return
		}

		try {
			await navigator.clipboard?.writeText(url)
			enqueueSnackbar(t('linkCopiedToClipboard'), {})
		} catch {
			// clipboard blocked — stay quiet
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