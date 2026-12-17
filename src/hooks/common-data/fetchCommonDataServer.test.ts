import { fetchAllCommonDataServer } from './fetchCommonDataServer'

const mockApi = {
	songUserManagementApi: { getUserLikes: jest.fn() },
	teamMembersApi: { getTeamsOfUser: jest.fn() },
	teamGettingApi: { getAllSubdomains: jest.fn() },
}

jest.mock('../../api/tech-and-hooks/useServerApi', () => ({
	useServerApi: async () => mockApi,
}))

const teams = [{ guid: 'team-1' }]
const aliases = ['tym', 'admin']

describe('fetchAllCommonDataServer', () => {
	beforeEach(() => {
		jest.clearAllMocks()
		mockApi.songUserManagementApi.getUserLikes.mockResolvedValue({
			likes: [{ packGuid: 'pack-1' }],
		})
		mockApi.teamMembersApi.getTeamsOfUser.mockResolvedValue({ teams })
		mockApi.teamGettingApi.getAllSubdomains.mockResolvedValue({ aliases })
	})

	it('returns all common data when every request succeeds', async () => {
		const result = await fetchAllCommonDataServer()

		expect(result).toEqual({
			translationLikes: [{ packGuid: 'pack-1' }],
			teamsOfUser: teams,
			allsubdomains: aliases,
		})
	})

	it('keeps teams and subdomains when the translation likes request fails', async () => {
		mockApi.songUserManagementApi.getUserLikes.mockRejectedValue(
			new Error('socket hang up')
		)

		const result = await fetchAllCommonDataServer()

		expect(result.translationLikes).toEqual([])
		expect(result.teamsOfUser).toEqual(teams)
		expect(result.allsubdomains).toEqual(aliases)
	})

	it('keeps likes and subdomains when the teams request fails', async () => {
		mockApi.teamMembersApi.getTeamsOfUser.mockRejectedValue(
			new Error('socket hang up')
		)

		const result = await fetchAllCommonDataServer()

		expect(result.teamsOfUser).toEqual([])
		expect(result.translationLikes).toEqual([{ packGuid: 'pack-1' }])
		expect(result.allsubdomains).toEqual(aliases)
	})
})
