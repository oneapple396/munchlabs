import type { ConversationState, NourishEngine, NourishRequest } from './types';
import type { PreferenceContext } from './context';
import { localEngine } from '../engine';
import { MAX_MESSAGE_LENGTH } from './limits';

/**
 * Returns the active Nourish engine. Milestone 2 uses the fully local specialized engine
 * (no network, no API key, $0). To experiment with a hosted model later, implement NourishEngine
 * in a server-side function and return a client for it here — never call a paid API from the browser.
 */
export function getEngine(): NourishEngine {
  return localEngine;
}

let counter = 0;
export function createRequest(message: string, context: PreferenceContext, state?: ConversationState, now: Date = new Date()): NourishRequest {
  counter += 1;
  return {
    id: `req_${now.getTime().toString(36)}_${counter}`,
    message: message.trim().slice(0, MAX_MESSAGE_LENGTH),
    createdAt: now.toISOString(),
    localHour: now.getHours(),
    localDate: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`,
    context,
    ...(state ? { state } : {}),
  };
}

export { MAX_MESSAGE_LENGTH };
