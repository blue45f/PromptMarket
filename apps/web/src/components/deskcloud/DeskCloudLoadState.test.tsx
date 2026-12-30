import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import FeedbackForm from './FeedbackForm'
import ReviewWall from './ReviewWall'

import type { ReviewClient, SurveyClient } from '@heejun/deskcloud'

vi.mock('./config', () => ({ DESKCLOUD_APP_ID: 'promptmarket' }))

afterEach(cleanup)

function expectLoading(message: string) {
  const loading = screen.getByText(message)
  const icon = loading.querySelector('svg[aria-hidden="true"]')
  expect(icon?.classList.contains('motion-safe:animate-spin')).toBe(true)
  expect(screen.queryByRole('alert')).toBeNull()
}

function expectError(message: string) {
  const alert = screen.getByRole('alert')
  expect(alert.textContent).toBe(message)
  expect(alert.querySelector('span[aria-hidden="true"] svg')).not.toBeNull()
}

function surveyClient(getActive: SurveyClient['getActive']): SurveyClient {
  return { getActive, submit: vi.fn<SurveyClient['submit']>() }
}

function reviewClient(
  getWall: ReviewClient['getWall'],
  getAggregate: ReviewClient['getAggregate']
): ReviewClient {
  return {
    getWall,
    getAggregate,
    submit: vi.fn<ReviewClient['submit']>(),
    list: vi.fn<ReviewClient['list']>(),
  }
}

describe('DeskCloud loading and error states', () => {
  it('keeps the feedback loading icon and announces a failed request', async () => {
    render(
      <FeedbackForm
        client={surveyClient(
          vi.fn<SurveyClient['getActive']>().mockRejectedValue(new Error('unavailable'))
        )}
      />
    )
    expectLoading('불러오는 중…')
    await screen.findByRole('alert')
    expectError('피드백 폼을 불러오지 못했어요')
    expect(screen.queryByText('불러오는 중…')).toBeNull()
  })

  it('keeps the no-survey result distinct from a load failure', async () => {
    render(
      <FeedbackForm
        client={surveyClient(vi.fn<SurveyClient['getActive']>().mockRejectedValue({ status: 404 }))}
      />
    )
    expectLoading('불러오는 중…')
    await screen.findByText('지금 진행 중인 설문이 없어요.')
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('keeps the reviews loading icon and announces a wall failure', async () => {
    const client = reviewClient(
      vi.fn<ReviewClient['getWall']>().mockRejectedValue(new Error('unavailable')),
      vi
        .fn<ReviewClient['getAggregate']>()
        .mockRejectedValue(new Error('optional aggregate unavailable'))
    )
    render(<ReviewWall client={client} />)
    expectLoading('리뷰를 불러오는 중…')
    await screen.findByRole('alert')
    expectError('리뷰를 불러오지 못했어요')
    expect(screen.queryByText('리뷰를 불러오는 중…')).toBeNull()
  })

  it('keeps the wall result usable without an optional aggregate', async () => {
    const client = reviewClient(
      vi.fn<ReviewClient['getWall']>().mockResolvedValue({ items: [] }),
      vi
        .fn<ReviewClient['getAggregate']>()
        .mockRejectedValue(new Error('optional aggregate unavailable'))
    )
    render(<ReviewWall client={client} />)
    expectLoading('리뷰를 불러오는 중…')
    await screen.findByText('아직 리뷰가 없어요.')
    expect(screen.queryByRole('alert')).toBeNull()
  })
})
