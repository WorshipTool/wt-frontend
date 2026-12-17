import { useEffect, useState } from 'react'

/**
 * This hook holds current value in local storage.
 * Loads the value on beginning and saves it on change.
 * @param key
 * @returns
 */
export const useLocalStorage = <T = string>(key: string) => {
	const get = (): T | undefined => {
		try {
			// Merely accessing localStorage can throw when storage is blocked
			const raw = localStorage.getItem(key)
			if (!raw) return undefined
			return JSON.parse(raw)
		} catch {
			return undefined
		}
	}

	// Hook holds the current value
	const [value, setValue] = useState<T | undefined>(get)

	useEffect(() => {
		setValue(get())
	}, [key])

	/**
	 * Set the value in local storage. If value is undefined, the key will be removed.
	 * @param value your value or undefined
	 */
	const set = (value: T | undefined) => {
		if (value === undefined) {
			remove()
			return
		}

		try {
			localStorage.setItem(key, JSON.stringify(value))
		} catch {
			// Storage is blocked; keep the value in memory only
		}

		setValue(value)
	}

	const remove = () => {
		try {
			localStorage.removeItem(key)
		} catch {
			// Storage is blocked; nothing to remove
		}
	}

	return {
		value,
		set,
		remove,
	}
}
