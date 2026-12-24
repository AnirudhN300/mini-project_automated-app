import { useEffect, useMemo, useState } from 'react'
import './App.css'

const emptyEmployee = {
  name: '',
  role: '',
  department: '',
  email: '',
  status: 'Active',
}

const emptyEntity = {
  name: '',
  description: '',
}

function App() {
  const [page, setPage] = useState('employees')
  const [employees, setEmployees] = useState([])
  const [departments, setDepartments] = useState([])
  const [jobRoles, setJobRoles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('All')
  const [departmentFilter, setDepartmentFilter] = useState('All')

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState(emptyEmployee)
  const [entityData, setEntityData] = useState(emptyEntity)
  const [saving, setSaving] = useState(false)

  const isDepartmentPage = page === 'departments'
  const isRolePage = page === 'roles'
  const isEmployeePage = page === 'employees'

  const entityConfig = isDepartmentPage
    ? {
        endpoint: '/api/departments',
        label: 'Department',
        field: 'name',
        items: departments,
        setItems: setDepartments,
      }
    : {
        endpoint: '/api/job-roles',
        label: 'Job Role',
        field: 'title',
        items: jobRoles,
        setItems: setJobRoles,
      }

  const loadAllData = async () => {
    try {
      setError('')

      const [employeeResponse, departmentResponse, roleResponse] =
        await Promise.all([
          fetch('/api/employees'),
          fetch('/api/departments'),
          fetch('/api/job-roles'),
        ])

      if (!employeeResponse.ok || !departmentResponse.ok || !roleResponse.ok) {
        throw new Error('Unable to load application data.')
      }

      const [employeeData, departmentData, roleData] = await Promise.all([
        employeeResponse.json(),
        departmentResponse.json(),
        roleResponse.json(),
      ])

      setEmployees(employeeData)
      setDepartments(departmentData)
      setJobRoles(roleData)
    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAllData()
  }, [])

  const roles = useMemo(
    () => jobRoles.map(role => role.title),
    [jobRoles]
  )

  const departmentNames = useMemo(
    () => departments.map(department => department.name),
    [departments]
  )

  const filteredEmployees = employees.filter(employee => {
    const matchesSearch = `${employee.name} ${employee.email}`
      .toLowerCase()
      .includes(search.toLowerCase())

    const matchesRole = roleFilter === 'All' || employee.role === roleFilter
    const matchesDepartment =
      departmentFilter === 'All' || employee.department === departmentFilter

    return matchesSearch && matchesRole && matchesDepartment
  })

  const activeCount = employees.filter(
    employee => employee.status === 'Active'
  ).length

  const filteredEntities = entityConfig.items.filter(item => {
    const value = item[entityConfig.field] || ''
    const description = item.description || ''

    return `${value} ${description}`
      .toLowerCase()
      .includes(search.toLowerCase())
  })

  const openAddEmployee = () => {
    setEditingId(null)
    setFormData(emptyEmployee)
    setShowForm(true)
  }

  const openEditEmployee = employee => {
    setEditingId(employee.id)
    setFormData({
      name: employee.name || '',
      role: employee.role || '',
      department: employee.department || '',
      email: employee.email || '',
      status: employee.status || 'Active',
    })
    setShowForm(true)
  }

  const openAddEntity = () => {
    setEditingId(null)
    setEntityData(emptyEntity)
    setShowForm(true)
  }

  const openEditEntity = item => {
    setEditingId(item.id)
    setEntityData({
      name: item[entityConfig.field] || '',
      description: item.description || '',
    })
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingId(null)
    setFormData(emptyEmployee)
    setEntityData(emptyEntity)
  }

  const handleEmployeeInput = event => {
    const { name, value } = event.target
    setFormData(previous => ({ ...previous, [name]: value }))
  }

  const handleEmployeeSubmit = async event => {
    event.preventDefault()
    setSaving(true)
    setError('')

    try {
      const isEditing = editingId !== null
      const response = await fetch(
        isEditing ? `/api/employees/${editingId}` : '/api/employees',
        {
          method: isEditing ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        }
      )

      if (!response.ok) {
        throw new Error(
          isEditing ? 'Unable to update employee.' : 'Unable to add employee.'
        )
      }

      closeForm()
      await loadAllData()
    } catch (err) {
      setError(err.message || 'Unable to save employee.')
    } finally {
      setSaving(false)
    }
  }

  const handleEntitySubmit = async event => {
    event.preventDefault()
    setSaving(true)
    setError('')

    try {
      const payload = {
        [entityConfig.field]: entityData.name.trim(),
        description: entityData.description.trim(),
      }

      const isEditing = editingId !== null
      const response = await fetch(
        isEditing
          ? `${entityConfig.endpoint}/${editingId}`
          : entityConfig.endpoint,
        {
          method: isEditing ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      )

      if (response.status === 409) {
        throw new Error(
          `This ${entityConfig.label.toLowerCase()} already exists or is currently assigned to an employee.`
        )
      }

      if (!response.ok) {
        throw new Error(`Unable to save ${entityConfig.label.toLowerCase()}.`)
      }

      closeForm()
      await loadAllData()
    } catch (err) {
      setError(err.message || 'Unable to save record.')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteEmployee = async id => {
    if (!window.confirm('Are you sure you want to delete this employee?')) return

    try {
      setError('')
      const response = await fetch(`/api/employees/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) throw new Error('Unable to delete employee.')

      await loadAllData()
    } catch (err) {
      setError(err.message || 'Unable to delete employee.')
    }
  }

  const handleDeleteEntity = async id => {
    if (!window.confirm(`Are you sure you want to delete this ${entityConfig.label.toLowerCase()}?`)) return

    try {
      setError('')
      const response = await fetch(`${entityConfig.endpoint}/${id}`, {
        method: 'DELETE',
      })

      if (response.status === 409) {
        throw new Error(
          `This ${entityConfig.label.toLowerCase()} is assigned to an employee and cannot be deleted.`
        )
      }

      if (!response.ok) throw new Error(`Unable to delete ${entityConfig.label.toLowerCase()}.`)

      await loadAllData()
    } catch (err) {
      setError(err.message || 'Unable to delete record.')
    }
  }

  const pageTitle = isEmployeePage
    ? 'Employee Management'
    : isDepartmentPage
      ? 'Departments'
      : 'Job Roles'

  const pageDescription = isEmployeePage
    ? 'Manage your people, teams and employee information.'
    : isDepartmentPage
      ? 'Create and manage your organization departments.'
      : 'Create and manage job titles across your organization.'

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">E</div>
          <span>Employ<span className="brand-light">Flow</span></span>
        </div>

        <div className="sidebar-section">WORKSPACE</div>

        <button
          type="button"
          className={`nav-item ${isEmployeePage ? 'active' : ''}`}
          onClick={() => { setPage('employees'); setSearch(''); setError('') }}
        >
          <span className="nav-icon">▦</span>
          Employee Management
        </button>

        <button
          type="button"
          className={`nav-item ${isDepartmentPage ? 'active' : ''}`}
          onClick={() => { setPage('departments'); setSearch(''); setError('') }}
        >
          <span className="nav-icon">▤</span>
          Departments
        </button>

        <button
          type="button"
          className={`nav-item ${isRolePage ? 'active' : ''}`}
          onClick={() => { setPage('roles'); setSearch(''); setError('') }}
        >
          <span className="nav-icon">◎</span>
          Job Roles
        </button>

        <div className="sidebar-footer">
          <div className="profile-avatar">AN</div>
          <div>
            <strong>Administrator</strong>
            <span>Management Portal</span>
          </div>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / {pageTitle}</span>
            <h1>{pageTitle}</h1>
            <p>{pageDescription}</p>
          </div>

          <button
            className="primary-button"
            onClick={isEmployeePage ? openAddEmployee : openAddEntity}
          >
            <span>＋</span>
            {isEmployeePage
              ? 'Add Employee'
              : isDepartmentPage
                ? 'Add Department'
                : 'Add Job Role'}
          </button>
        </header>

        {error && (
          <div className="alert-error" role="alert">
            {error}
            <button onClick={() => setError('')} aria-label="Dismiss error">×</button>
          </div>
        )}

        {isEmployeePage && (
          <section className="stats-grid" aria-label="Employee statistics">
            <article className="stat-card">
              <div className="stat-icon purple">♙</div>
              <div className="stat-label">Total Employees</div>
              <div className="stat-value">{employees.length}</div>
              <div className="stat-note">People in your organization</div>
            </article>

            <article className="stat-card">
              <div className="stat-icon green">✓</div>
              <div className="stat-label">Active Employees</div>
              <div className="stat-value">{activeCount}</div>
              <div className="stat-note">Currently active</div>
            </article>

            <article className="stat-card">
              <div className="stat-icon orange">▤</div>
              <div className="stat-label">Departments</div>
              <div className="stat-value">{departments.length}</div>
              <div className="stat-note">Registered departments</div>
            </article>

            <article className="stat-card">
              <div className="stat-icon blue">◎</div>
              <div className="stat-label">Job Roles</div>
              <div className="stat-value">{jobRoles.length}</div>
              <div className="stat-note">Registered job roles</div>
            </article>
          </section>
        )}

        <section className="directory-panel">
          <div className="panel-heading">
            <div>
              <h2>
                {isEmployeePage
                  ? 'Employee Directory'
                  : isDepartmentPage
                    ? 'Department Directory'
                    : 'Job Role Directory'}
              </h2>
              <p>
                {isEmployeePage
                  ? 'View and manage your team members.'
                  : `View and manage your ${pageTitle.toLowerCase()}.`}
              </p>
            </div>

            <span className="employee-count">
              {isEmployeePage
                ? `${filteredEmployees.length} employees`
                : `${filteredEntities.length} records`}
            </span>
          </div>

          <div className="toolbar">
            <div className="search-box">
              <span>⌕</span>
              <input
                type="search"
                placeholder={
                  isEmployeePage
                    ? 'Search by name or email...'
                    : `Search ${pageTitle.toLowerCase()}...`
                }
                value={search}
                onChange={event => setSearch(event.target.value)}
                aria-label={`Search ${pageTitle}`}
              />
            </div>

            {isEmployeePage && (
              <>
                <select
                  value={roleFilter}
                  onChange={event => setRoleFilter(event.target.value)}
                  aria-label="Filter by role"
                >
                  <option value="All">All Roles</option>
                  {roles.map(role => (
                    <option key={role} value={role}>{role}</option>
                  ))}
                </select>

                <select
                  value={departmentFilter}
                  onChange={event => setDepartmentFilter(event.target.value)}
                  aria-label="Filter by department"
                >
                  <option value="All">All Departments</option>
                  {departmentNames.map(department => (
                    <option key={department} value={department}>{department}</option>
                  ))}
                </select>
              </>
            )}
          </div>

          {loading ? (
            <div className="empty-state">Loading data...</div>
          ) : (
            <div className="table-wrap">
              {isEmployeePage ? (
                <table>
                  <thead>
                    <tr>
                      <th>EMPLOYEE</th>
                      <th>ROLE</th>
                      <th>DEPARTMENT</th>
                      <th>EMAIL</th>
                      <th>STATUS</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEmployees.map(employee => (
                      <tr key={employee.id}>
                        <td>
                          <div className="employee-cell">
                            <div className="employee-avatar">
                              {(employee.name || '?').charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <strong>{employee.name}</strong>
                              <span>Employee #{employee.id}</span>
                            </div>
                          </div>
                        </td>
                        <td>{employee.role}</td>
                        <td><span className="department-tag">{employee.department}</span></td>
                        <td className="email-cell">{employee.email}</td>
                        <td>
                          <span className={`status ${employee.status === 'Active' ? 'status-active' : 'status-inactive'}`}>
                            {employee.status || 'Inactive'}
                          </span>
                        </td>
                        <td>
                          <div className="actions">
                            <button className="edit-button" onClick={() => openEditEmployee(employee)}>
                              Edit
                            </button>
                            <button className="delete-button" onClick={() => handleDeleteEmployee(employee.id)}>
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>{isDepartmentPage ? 'DEPARTMENT NAME' : 'JOB TITLE'}</th>
                      <th>DESCRIPTION</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEntities.map(item => (
                      <tr key={item.id}>
                        <td>
                          <strong>{item[entityConfig.field]}</strong>
                          <div className="entity-id">Record #{item.id}</div>
                        </td>
                        <td>{item.description || '—'}</td>
                        <td>
                          <div className="actions">
                            <button className="edit-button" onClick={() => openEditEntity(item)}>
                              Edit
                            </button>
                            <button className="delete-button" onClick={() => handleDeleteEntity(item.id)}>
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {isEmployeePage && filteredEmployees.length === 0 && (
                <div className="empty-state">
                  {employees.length === 0
                    ? 'No employees found. Add your first employee.'
                    : 'No employees match your search or filters.'}
                </div>
              )}

              {!isEmployeePage && filteredEntities.length === 0 && (
                <div className="empty-state">
                  No records found. Add your first {entityConfig.label.toLowerCase()}.
                </div>
              )}
            </div>
          )}
        </section>

        <footer className="page-footer">
          Employee Management System <span>•</span> Automated Application Deployment Project
        </footer>
      </section>

      {showForm && (
        <div
          className="modal-backdrop"
          onMouseDown={event => {
            if (event.target === event.currentTarget) closeForm()
          }}
        >
          <section className="employee-modal" role="dialog" aria-modal="true">
            {isEmployeePage ? (
              <>
                <div className="modal-heading">
                  <div>
                    <h2>{editingId !== null ? 'Edit Employee' : 'Add Employee'}</h2>
                    <p>Enter the employee details below.</p>
                  </div>
                  <button className="close-button" onClick={closeForm} aria-label="Close form">×</button>
                </div>

                <form onSubmit={handleEmployeeSubmit}>
                  <label>
                    Full Name
                    <input name="name" value={formData.name} onChange={handleEmployeeInput} placeholder="Enter full name" required />
                  </label>

                  <label>
                    Email Address
                    <input name="email" type="email" value={formData.email} onChange={handleEmployeeInput} placeholder="name@example.com" required />
                  </label>

                  <label>
                    Job Role
                    <select name="role" value={formData.role} onChange={handleEmployeeInput} required>
                      <option value="">Select job role</option>
                      {jobRoles.map(role => (
                        <option key={role.id} value={role.title}>{role.title}</option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Department
                    <select name="department" value={formData.department} onChange={handleEmployeeInput} required>
                      <option value="">Select department</option>
                      {departments.map(department => (
                        <option key={department.id} value={department.name}>{department.name}</option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Employment Status
                    <select name="status" value={formData.status} onChange={handleEmployeeInput}>
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </label>

                  <div className="modal-actions">
                    <button type="button" className="secondary-button" onClick={closeForm}>Cancel</button>
                    <button type="submit" className="primary-button" disabled={saving}>
                      {saving ? 'Saving...' : editingId !== null ? 'Save Changes' : 'Add Employee'}
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <>
                <div className="modal-heading">
                  <div>
                    <h2>
                      {editingId !== null ? 'Edit' : 'Add'} {entityConfig.label}
                    </h2>
                    <p>Enter the details below.</p>
                  </div>
                  <button className="close-button" onClick={closeForm} aria-label="Close form">×</button>
                </div>

                <form onSubmit={handleEntitySubmit}>
                  <label>
                    {entityConfig.label} Name
                    <input
                      value={entityData.name}
                      onChange={event => setEntityData(previous => ({
                        ...previous,
                        name: event.target.value,
                      }))}
                      placeholder={`Enter ${entityConfig.label.toLowerCase()} name`}
                      required
                    />
                  </label>

                  <label>
                    Description
                    <textarea
                      value={entityData.description}
                      onChange={event => setEntityData(previous => ({
                        ...previous,
                        description: event.target.value,
                      }))}
                      placeholder="Enter a short description (optional)"
                      rows="3"
                    />
                  </label>

                  <div className="modal-actions">
                    <button type="button" className="secondary-button" onClick={closeForm}>Cancel</button>
                    <button type="submit" className="primary-button" disabled={saving}>
                      {saving ? 'Saving...' : editingId !== null ? 'Save Changes' : `Add ${entityConfig.label}`}
                    </button>
                  </div>
                </form>
              </>
            )}
          </section>
        </div>
      )}
    </main>
  )
}

export default App
