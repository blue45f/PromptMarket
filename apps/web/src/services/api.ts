// Preserve the historical module path while keeping the HTTP client and
// error handling in the infrastructure layer as the single source of truth.
export { api, applyAuth, getErrorMessage } from '../infrastructure/api'
