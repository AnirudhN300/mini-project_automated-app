import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/employees')
      .then(response => {
        if (!response.ok) throw new Error('Failed to fetch employees')
        return response.json()
      })
      .then(data => setEmployees(data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="container">
      <header>
        <h1>Employee Management</h1>
        <p>Automated Application Deployment Project</p>
      </header>

      <section className="dashboard">
        <h2>Employee Directory</h2>
        {loading && <p>Loading employees...</p>}
        {error && <p className="error">{error}</p>}

        {!loading && !error && (
          <>
            <h3>Total Employees: {employees.length}</h3>
            <table>
              <thead>
                <tr><th>ID</th><th>Name</th><th>Role</th></tr>
              </thead>
              <tbody>
                {employees.map(employee => (
                  <tr key={employee.id}>
                    <td>{employee.id}</td>
                    <td>{employee.name}</td>
                    <td>{employee.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </section>
    </div>
  )
}

export default App
