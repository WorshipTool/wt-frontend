/** @jest-environment node */
import { renderToString } from 'react-dom/server'
import { ClientHostnameProvider, useClientHostname } from './useClientHostname'

const Hostname = () => <>{useClientHostname()}</>

describe('useClientHostname', () => {
	it('returns the request hostname on the very first render', () => {
		const html = renderToString(
			<ClientHostnameProvider hostname="tymy.chvalotce.cz">
				<Hostname />
			</ClientHostnameProvider>
		)

		expect(html).toBe('tymy.chvalotce.cz')
	})
})
