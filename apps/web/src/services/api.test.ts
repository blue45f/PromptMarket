import { describe, expect, it } from 'vitest'

import * as canonicalApi from '../infrastructure/api'

import * as compatibilityApi from './api'

describe('legacy API import compatibility', () => {
  it('exports the exact canonical client, auth helper and error formatter', () => {
    expect(compatibilityApi.api).toBe(canonicalApi.api)
    expect(compatibilityApi.applyAuth).toBe(canonicalApi.applyAuth)
    expect(compatibilityApi.getErrorMessage).toBe(canonicalApi.getErrorMessage)
  })

  it('does not expose transport-level technical error text through the compatibility path', () => {
    const error = new Error('Request failed with status code 502')
    error.name = 'HTTPError'
    expect(compatibilityApi.getErrorMessage(error, 'fallback')).toBe('fallback')
  })
})
