import { handleAssistant } from '../server/assistant-core.mjs';

// Only the platform Request is forwarded, never arbitrary request properties or
// runtime handler context as test dependency-injection options.
export default { fetch: request => handleAssistant(request) };
