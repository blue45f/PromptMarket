import { type SearchClient } from '@heejun/deskcloud'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import SearchDeskPalette from './SearchDeskPalette'

afterEach(cleanup)

function openSearch(search: ReturnType<typeof vi.fn>) {
  render(<SearchDeskPalette client={{ search } as unknown as SearchClient} />)
  fireEvent.keyDown(window, { key: '/', ctrlKey: true })
  return screen.getByRole('combobox')
}

function response(title: string) {
  return { hits: [{ id: title, title }] }
}

describe('SearchDeskPalette', () => {
  it('hides earlier hits immediately and never returns them after a failed newer query', async () => {
    const search = vi
      .fn()
      .mockResolvedValueOnce(response('First result'))
      .mockRejectedValueOnce(new Error('Search unavailable'))
      .mockResolvedValueOnce(response('Recovered result'))
    const input = openSearch(search)
    fireEvent.change(input, { target: { value: 'first' } })
    expect(await screen.findByText('First result')).toBeTruthy()

    fireEvent.change(input, { target: { value: 'second' } })
    expect(screen.queryByText('First result')).toBeNull()
    await waitFor(() => expect(search).toHaveBeenCalledWith({ q: 'second', limit: 12 }))
    await waitFor(() => expect(screen.queryByRole('status')).toBeNull())
    expect(screen.queryByRole('option')).toBeNull()

    fireEvent.change(input, { target: { value: 'third' } })
    expect(await screen.findByText('Recovered result')).toBeTruthy()
  })

  it('recovers from a synchronous SDK failure without retaining loading state', async () => {
    const search = vi
      .fn()
      .mockImplementationOnce(() => {
        throw new Error('Search unavailable')
      })
      .mockResolvedValueOnce(response('Second result'))
    const input = openSearch(search)
    fireEvent.change(input, { target: { value: 'first' } })
    await waitFor(() => expect(search).toHaveBeenCalledWith({ q: 'first', limit: 12 }))
    await waitFor(() => expect(screen.queryByRole('status')).toBeNull())
    expect(screen.queryByRole('option')).toBeNull()

    fireEvent.change(input, { target: { value: 'second' } })
    expect(await screen.findByText('Second result')).toBeTruthy()
  })

  it('ignores a result that resolves while a different input is waiting for debounce', async () => {
    let resolveFirst: ((value: ReturnType<typeof response>) => void) | undefined
    const first = new Promise<ReturnType<typeof response>>((resolve) => {
      resolveFirst = resolve
    })
    const search = vi
      .fn()
      .mockReturnValueOnce(first)
      .mockResolvedValueOnce(response('Current result'))
    const input = openSearch(search)
    fireEvent.change(input, { target: { value: 'first' } })
    await waitFor(() => expect(search).toHaveBeenCalledWith({ q: 'first', limit: 12 }))

    fireEvent.change(input, { target: { value: 'second' } })
    await act(async () => {
      resolveFirst?.(response('Late result'))
    })
    expect(screen.queryByText('Late result')).toBeNull()
    expect(await screen.findByText('Current result')).toBeTruthy()
    expect(screen.queryByText('Late result')).toBeNull()
  })
})
