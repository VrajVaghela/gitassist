export const EXTENSION_RELOAD_MESSAGE =
  'The extension was reloaded or updated. Refresh this GitHub tab and try again.';

export function isExtensionContextInvalidated(error: unknown): boolean {
  return error instanceof Error && error.message.includes('Extension context invalidated');
}

export async function sendRuntimeMessage<TResponse = unknown>(message: unknown): Promise<TResponse> {
  if (!chrome.runtime?.id) {
    throw new Error(EXTENSION_RELOAD_MESSAGE);
  }

  try {
    return await chrome.runtime.sendMessage(message);
  } catch (error) {
    if (isExtensionContextInvalidated(error)) {
      throw new Error(EXTENSION_RELOAD_MESSAGE);
    }

    throw error;
  }
}
