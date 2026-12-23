import { render, screen, waitFor } from '@testing-library/react'
import App from './App'

describe('Employee Management Dashboard', () => {
  beforeEach(() => {
    global.fetch = jest.fn()
  })

  afterEach(() => {
    jest.resetAllMocks()
  })

  test('displays employee records successfully', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => [
        { id: 1, name: 'Anirudh', role: 'DevOps Engineer' },
        { id: 2, name: 'Dhanush', role: 'Java Developer' },
        { id: 3, name: 'Swati', role: 'QA Engineer' }
      ]
    })

    render(<App />)

    expect(await screen.findByText('Anirudh')).toBeInTheDocument()
    expect(screen.getByText('Dhanush')).toBeInTheDocument()
    expect(screen.getByText('Swati')).toBeInTheDocument()
    expect(screen.getByText('Total Employees: 3')).toBeInTheDocument()
  })

  test('displays loading message while fetching employees', async () => {
    let resolveFetch

    global.fetch.mockReturnValue(
      new Promise(resolve => {
        resolveFetch = resolve
      })
    )

    render(<App />)

    expect(screen.getByText('Loading employees...')).toBeInTheDocument()

    resolveFetch({
      ok: true,
      json: async () => []
    })

    await waitFor(() => {
      expect(screen.queryByText('Loading employees...')).not.toBeInTheDocument()
    })
  })

  test('displays error message when API request fails', async () => {
    global.fetch.mockRejectedValue(new Error('Network error'))

    render(<App />)

    expect(await screen.findByText('Network error')).toBeInTheDocument()
  })
})
