import { PackGuid } from '@/api/dtos'
import { useServerApi } from '@/api/tech-and-hooks/useServerApi'
import {
	AllCommonData,
	TranslationLike,
} from '@/hooks/common-data/common-data.types'

// This all is sent on every first request... so optimize it!

// Every request has its own fallback. If one fails (for example the backend
// drops the socket), only its own data is empty; the other results still load.

export const fetchAllCommonDataServer = async (): Promise<AllCommonData> => {
	const api = await useServerApi()

	/** Get translation likes of user */
	const translationLikes: TranslationLike[] = await api.songUserManagementApi
		.getUserLikes()
		.then((res) =>
			res.likes.map((tl) => ({
				packGuid: tl.packGuid as PackGuid,
			}))
		)
		.catch(() => [])

	/** Get teams of user */
	const teamsOfUser = await api.teamMembersApi
		.getTeamsOfUser()
		.then((res) => res.teams)
		.catch(() => [])

	/** Get playlist of user */
	// const playlists = await handleServerApiCall(
	// 	Api.getPlaylistsOfUser()
	// )

	/** Get all subdomains */
	const allsubdomains = await api.teamGettingApi
		.getAllSubdomains()
		.then((res) => res.aliases)
		.catch(() => [])

	/** Get user permissions */
	// const p = await handleServerApiCall(
	// 	Api.getUserPermissions()
	// )
	// const pFormatted = p.map((p) => ({
	// 	type: p.type as PermissionType<PermissionsTypes>,
	// 	payload: apiToPermissionPayload(p.payload),
	// 	guid: p.guid,
	// }))
	// can be too large

	/** Get user favourites */
	// const favourites = await handleServerApiCall(
	// 	Api.getFavourites()
	// )

	return {
		translationLikes,
		teamsOfUser,
		// playlistsOfUser: playlists.playlists,
		allsubdomains,
		// permissionsOfUser: pFormatted,
		// favourites: favourites,
	}
}
