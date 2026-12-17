import { PackGuid } from '@/api/dtos'
import { useServerApi } from '@/api/tech-and-hooks/useServerApi'
import {
	AllCommonData,
	TranslationLike,
} from '@/hooks/common-data/common-data.types'

// This all is sent on every first request... so optimize it!

const withFallback = async <T>(
	name: string,
	call: () => Promise<T>,
	fallback: T
): Promise<T> => {
	try {
		return await call()
	} catch (e) {
		console.error(`Common data: ${name} failed`, e)
		return fallback
	}
}

export const fetchAllCommonDataServer = async (): Promise<AllCommonData> => {
	const api = await useServerApi()

	// Each call has its own fallback, so one failure does not empty the others.
	const [translationLikes, teamsOfUser, allsubdomains] = await Promise.all([
		withFallback(
			'translation likes',
			async (): Promise<TranslationLike[]> => {
				const tLikes = await api.songUserManagementApi.getUserLikes()
				return tLikes.likes.map((tl) => ({
					packGuid: tl.packGuid as PackGuid,
				}))
			},
			[]
		),
		withFallback(
			'teams of user',
			async () => (await api.teamMembersApi.getTeamsOfUser()).teams,
			[] as AllCommonData['teamsOfUser']
		),
		withFallback(
			'subdomains',
			async () => (await api.teamGettingApi.getAllSubdomains()).aliases,
			[] as AllCommonData['allsubdomains']
		),
	])

	return { translationLikes, teamsOfUser, allsubdomains }
}
