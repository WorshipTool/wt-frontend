import { useEffect, useState } from 'react'

/**
 * Runs an action on window.localStorage and returns its result.
 *
 * Reading the `localStorage` global itself can throw a SecurityError when the
 * browser blocks storage (e.g. iOS Safari with cookies/site data blocked), so
 * the access must be inside the try block. Storage can also be missing
 * (SSR) or fail on write (quota). In all those cases we return undefined and
 * the hook keeps working with in-memory state.
 */
const withStorage = <R>(action: (storage: Storage) => R): R | undefined => {
	try {
		return action(window.localStorage)
	} catch {
		return undefined
	}
}

/**
 * This hook holds current value in local storage.
 * Loads the value on beginning and saves it on change.
 * @param key
 * @returns
 */
export const useLocalStorage = <T = string>(key: string) => {
	const get = (): T | undefined => {
		const raw = withStorage((storage) => storage.getItem(key))
		if (!raw) return undefined
		return JSON.parse(raw)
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

		const stringValue = JSON.stringify(value)
		withStorage((storage) => storage.setItem(key, stringValue))

		setValue(value)
	}

	const remove = () => {
		withStorage((storage) => storage.removeItem(key))
	}

	return {
		value,
		set,
		remove,
	}
}
