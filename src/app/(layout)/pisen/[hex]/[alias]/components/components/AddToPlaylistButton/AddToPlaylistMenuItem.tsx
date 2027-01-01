import PlaylistMenuItem from '@/common/components/Menu/SelectPlaylistMenu/PlaylistMenuItem'
import { Box, CircularProgress } from '@/common/ui'
import { PlaylistGuid } from '@/interfaces/playlist/playlist.types'
import { BasicVariantPack } from '@/types/song'
import { CheckCircle, PlaylistAdd } from '@mui/icons-material'
import React, { useCallback, useEffect } from 'react'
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
			reloadPlaylists()
				.catch(console.error)
				.finally(() => setLoading(false))
		}
	}, [variant])

	const onClick = useCallback(async () => {
		if (loading) return
		setLoading(true)
		try {
			if (!isInPlaylist) await addToPlaylist(variant.packGuid, playlistGuid)
			else await removeFromPlaylist(variant.packGuid, playlistGuid)
		} catch (e) {
			console.error(e)
		}
		try {
			// Always re-read the real state, also after a failed request
			await reloadPlaylists()
		} catch (e) {
			console.error(e)
		} finally {
			setLoading(false)
		}
	}, [loading, isInPlaylist, variant.packGuid, playlistGuid])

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
