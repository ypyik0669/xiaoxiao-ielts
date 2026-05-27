export function debugInfo(message: string, details?: unknown) {
  if (import.meta.env.DEV) console.info(message, details)
}

export function debugWarn(message: string, details?: unknown) {
  if (import.meta.env.DEV) console.warn(message, details)
}

export function debugError(message: string, details?: unknown) {
  if (import.meta.env.DEV) console.error(message, details)
}
