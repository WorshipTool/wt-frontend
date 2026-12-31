'use server'
import AppClientProviders from '@/app/components/AppClientProviders'
import LazyGoogleOAuthProvider from '@/app/components/LazyGoogleOAuthProvider'
import ThemeProvider from '@/app/providers/ThemeProvider'
import { fetchAllCommonDataServer } from '@/hooks/common-data/fetchCommonDataServer'
import { ClientHostnameProvider } from '@/hooks/pathname/useClientHostname'
import { CookiesProvider } from 'next-client-cookies/server'
import { headers } from 'next/headers'
import React from 'react'

type AppProvidersProps = {
	children?: React.ReactNode
}

export default async function AppProviders(props: AppProvidersProps) {
	const commonData = await fetchAllCommonDataServer()
	const hostname = (headers().get('host') ?? '').split(':')[0]

	return (
		<>
			<ThemeProvider>
				<CookiesProvider>
					<LazyGoogleOAuthProvider>
						<ClientHostnameProvider hostname={hostname}>
							<AppClientProviders test={'ahoj'} initialCommonData={commonData}>
								{props.children}
							</AppClientProviders>
						</ClientHostnameProvider>
					</LazyGoogleOAuthProvider>
				</CookiesProvider>
			</ThemeProvider>
		</>
	)
}
