'use client'
import { createContext, useContext, useEffect, useState } from 'react'

const hostnameContext = createContext('')

/**
 * Hands the request's hostname to client components, so the server render and
 * the first client render resolve the same subdomain. Without it the server
 * sees no hostname while the browser reads `window.location`, and every page on
 * a subdomain fails to hydrate.
 */
export const ClientHostnameProvider = ({
	hostname,
	children,
}: {
	hostname: string
	children?: React.ReactNode
}) => (
	<hostnameContext.Provider value={hostname}>
		{children}
	</hostnameContext.Provider>
)

export const useClientHostname = () => {
	const initialHostname = useContext(hostnameContext)
	const [hostname, setHostname] = useState(initialHostname)

	useEffect(() => {
		setHostname(window.location.hostname)
	}, [])

	return hostname
}
