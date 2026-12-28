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
    const apiData = {
      '/api/employees': [
        {
          id: 1,
          name: 'Anirudh',
          role: 'DevOps Engineer',
          department: 'Engineering',
          email: 'anirudh@example.com',
          status: 'Active',
        },
        {
          id: 2,
          name: 'Dhanush',
          role: 'Java Developer',
          department: 'Development',
          email: 'dhanush@example.com',
          status: 'Active',
        },
        {
          id: 3,
          name: 'Swati',
          role: 'QA Engineer',
          department: 'Testing',
          email: 'swati@example.com',
          status: 'Inactive',
        },
      ],
      '/api/departments': [
        { id: 1, name: 'Engineering' },
        { id: 2, name: 'Development' },
        { id: 3, name: 'Testing' },
      ],
      '/api/job-roles': [
        { id: 1, title: 'DevOps Engineer' },
        { id: 2, title: 'Java Developer' },
        { id: 3, title: 'QA Engineer' },
      ],
    }

    global.fetch.mockImplementation(url =>
      Promise.resolve({
        ok: true,
        json: async () => apiData[url],
      })
    )

    render(<App />)

    expect(await screen.findByText('Anirudh')).toBeInTheDocument()
    expect(screen.getByText('Dhanush')).toBeInTheDocument()
    expect(screen.getByText('Swati')).toBeInTheDocument()
    expect(screen.getByText('3 employees')).toBeInTheDocument()
  })

  test('displays loading message while fetching data', async () => {
    const pendingResolvers = []

    global.fetch.mockImplementation(
      () =>
        new Promise(resolve => {
          pendingResolvers.push(resolve)
        })
    )

    render(<App />)

    expect(screen.getByText('Loading data...')).toBeInTheDocument()

    pendingResolvers.forEach(resolve => {
      resolve({
        ok: true,
        json: async () => [],
      })
    })

    await waitFor(() => {
      expect(screen.queryByText('Loading data...')).not.toBeInTheDocument()
    })
  })

  test('displays error message when API request fails', async () => {
    global.fetch.mockRejectedValue(new Error('Network error'))

    render(<App />)

    expect(await screen.findByText('Network error')).toBeInTheDocument()
  })
})
