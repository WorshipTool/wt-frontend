import PlaylistMenuItem from '@/common/components/Menu/SelectPlaylistMenu/PlaylistMenuItem'
import { Box, CircularProgress } from '@/common/ui'
import { PlaylistGuid } from '@/interfaces/playlist/playlist.types'
import { BasicVariantPack } from '@/types/song'
import { CheckCircle, PlaylistAdd } from '@mui/icons-material'
import { isAxiosError } from 'axios'
import { useTranslations } from 'next-intl'
import { useSnackbar } from 'notistack'
import React, { useEffect } from 'react'
import usePlaylistsGeneral from '../../../../../../../../hooks/playlist/usePlaylistsGeneral'

interface PlaylistMenuItemProps {
	variant: BasicVariantPack
	guid: PlaylistGuid
	title: string
}

export default function AddToPlaylistMenuItem({
	variant,
	guid: playlistGuid,
	title,
}: PlaylistMenuItemProps) {
	const {
		addVariantToPlaylist: addToPlaylist,
		removeVariantFromPlaylist: removeFromPlaylist,
	} = usePlaylistsGeneral()
	const { isVariantInPlaylist } = usePlaylistsGeneral()
	const { enqueueSnackbar } = useSnackbar()
	const tErrors = useTranslations('errors')

	const [loading, setLoading] = React.useState(true)
	const [isInPlaylist, setIsInPlaylist] = React.useState<boolean>(false)

	const reloadPlaylists = () => {
		return isVariantInPlaylist(variant.packGuid, playlistGuid).then((r) => {
			setIsInPlaylist(r)
		})
	}

	useEffect(() => {
		if (variant) {
			setLoading(true)
			reloadPlaylists().then(() => setLoading(false))
		}
	}, [variant])

	const onClick = async () => {
		if (loading) return
		setLoading(true)

		try {
			if (isInPlaylist) await removeFromPlaylist(variant.packGuid, playlistGuid)
			else await addToPlaylist(variant.packGuid, playlistGuid)
		} catch (e) {
			// 404 on removal = the song is already out of the playlist, so the
			// reload below is all that is needed
			const alreadyRemoved =
				isInPlaylist && isAxiosError(e) && e.response?.status === 404
			if (!alreadyRemoved) {
				console.error(e)
				enqueueSnackbar(tErrors('serverError'), { variant: 'error' })
			}
		}

		try {
			await reloadPlaylists()
		} catch (e) {
			console.error(e)
		} finally {
			setLoading(false)
		}
	}

	return (
		<PlaylistMenuItem
			guid={playlistGuid}
			title={title}
			onClick={onClick}
			icon={
				loading ? (
					<CircularProgress size={'1rem'} color="inherit" />
				) : !isInPlaylist ? (
					<PlaylistAdd fontSize="small" />
				) : (
					<Box color={'grey.800'}>
						<CheckCircle fontSize="small" color="inherit" />
					</Box>
				)
			}
		/>
	)
}
