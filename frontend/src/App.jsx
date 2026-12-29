import { useState } from "react"
import axios from "axios"


function App() {

  // Form States
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [department, setDepartment] = useState("")
  const [filterDepartment, setFilterDepartment] = useState("")

  // Employee Records
  const [employees, setEmployees] = useState([])

  // Edit Employee ID
  const [editId, setEditId] = useState(null)

  // Loading and Messages
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [loaded, setLoaded] = useState(false)

  // FastAPI Backend URL
  const apiUrl = "http://127.0.0.1:8000/employees"


  // GET EMPLOYEES
  async function getEmployees() {

    setLoading(true)
    setError("")

    try {

      const response = await axios.get(apiUrl)

      setEmployees(response.data)
      setLoaded(true)

    } catch (error) {

      console.log(error)
      setError("Unable to fetch employee details")

    } finally {

      setLoading(false)

    }
  }


  // CLEAR FORM
  function resetForm() {

    setName("")
    setEmail("")
    setDepartment("")
    setEditId(null)

  }


  // ADD AND UPDATE EMPLOYEE
  async function saveEmployee(e) {

    e.preventDefault()

    setSaving(true)
    setError("")
    setSuccess("")

    const employee = {
      name: name.trim(),
      email: email.trim(),
      department: department
    }

    try {

      let response

      if (editId !== null) {

        // PUT - Update Employee
        response = await axios.put(
          `${apiUrl}/${editId}`,
          employee
        )

      } else {

        // POST - Add Employee
        response = await axios.post(
          apiUrl,
          employee
        )

      }

      setSuccess(response.data.message)

      resetForm()

      await getEmployees()

    } catch (error) {

      console.log(error)

      if (error.response?.status === 409) {

        setError("Email already exists")

      } else if (error.response?.status === 422) {

        setError("Please enter valid employee details")

      } else if (error.response?.status === 404) {

        setError("Employee not found")

      } else {

        setError("Unable to save employee")

      }

    } finally {

      setSaving(false)

    }
  }


  // EDIT EMPLOYEE
  function editEmployee(employee) {

    setEditId(employee.id)

    setName(employee.name)

    setEmail(employee.email)

    setDepartment(employee.department)

    setError("")
    setSuccess("")

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    })

  }


  // DELETE EMPLOYEE
  async function deleteEmployee(employee) {

    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${employee.name}?`
    )

    if (!confirmDelete) {
      return
    }

    setError("")
    setSuccess("")
    setSaving(true)

    try {

      const response = await axios.delete(
        `${apiUrl}/${employee.id}`
      )

      setSuccess(response.data.message)

      if (editId === employee.id) {
        resetForm()
      }

      await getEmployees()

    } catch (error) {

      console.log(error)

      if (error.response?.status === 404) {

        setError("Employee not found")

      } else {

        setError("Unable to delete employee")

      }

    } finally {

      setSaving(false)

    }
  }


  return (

    <div className="tw:min-h-screen tw:bg-gray-100 tw:p-6">

      <div className="container py-4">

        <div className="card shadow border-0">

          <div className="card-body p-4">

            <h2 className="text-primary text-center mb-4 fw-bold">
              Employee Management System
            </h2>


            {/* Success Message */}

            {success && (
              <div className="alert alert-success">
                {success}
              </div>
            )}


            {/* Error Message */}

            {error && (
              <div className="alert alert-danger">
                {error}
              </div>
            )}


            {/* Employee Form */}

            <form onSubmit={saveEmployee}>

              <fieldset disabled={saving || loading}>

                {/* Employee Name */}

                <div className="mb-3">

                  <label htmlFor="name" className="form-label fw-bold">
                    Employee Name
                  </label>

                  <input
                    id="name"
                    type="text"
                    className="form-control"
                    placeholder="Enter employee name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />

                </div>


                {/* Employee Email */}

                <div className="mb-3">

                  <label htmlFor="email" className="form-label fw-bold">
                    Employee Email
                  </label>

                  <input
                    id="email"
                    type="email"
                    className="form-control"
                    placeholder="Enter employee email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />

                </div>


                {/* Department */}

                <div className="mb-4">

                  <label
                    htmlFor="department"
                    className="form-label fw-bold"
                  >
                    Department
                  </label>

                  <select
                    id="department"
                    className="form-select"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    required
                  >

                    <option value="">Select Department</option>
                    <option value="IT">IT</option>
                    <option value="HR">HR</option>
                    <option value="Finance">Finance</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Sales">Sales</option>

                  </select>

                </div>


                {/* Buttons */}

                <div className="d-flex gap-3 flex-wrap">

                  <button
                    type="submit"
                    className="btn btn-primary"
                  >
                    {saving
                      ? "Processing..."
                      : editId !== null
                      ? "Update Employee"
                      : "Add Employee"}
                  </button>


                  <button
                    type="button"
                    className="btn btn-success"
                    onClick={getEmployees}
                  >
                    {loading
                      ? "Loading..."
                      : "Get Employee Details"}
                  </button>


                  {editId !== null && (

                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={resetForm}
                    >
                      Cancel Edit
                    </button>

                  )}

                </div>

              </fieldset>

            </form>


            {/* Employee Table */}

            {loaded && (

              <div className="mt-5">

                <h4 className="mb-3 fw-bold">
                  Employee Details ({employees.length})
                </h4>

                <div className="table-responsive">

                  <table className="table table-bordered table-striped table-hover align-middle">

                    <thead className="table-dark">

                      <tr>

                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Department</th>
                        <th>Actions</th>

                      </tr>

                    </thead>


                    <tbody>

                      {employees.map((employee) => (

                        <tr key={employee.id}>

                          <td>{employee.id}</td>

                          <td>{employee.name}</td>

                          <td>{employee.email}</td>

                          <td>{employee.department}</td>


                          <td>

                            {/* Edit Button */}

                            <button
                              type="button"
                              className="btn btn-warning btn-sm me-2"
                              disabled={saving || loading}
                              onClick={() => editEmployee(employee)}
                            >
                              Edit
                            </button>


                            {/* Delete Button */}

                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              disabled={saving || loading}
                              onClick={() => deleteEmployee(employee)}
                            >
                              Delete
                            </button>

                          </td>

                        </tr>

                      ))}


                      {employees.length === 0 && (

                        <tr>

                          <td
                            colSpan={5}
                            className="text-center"
                          >
                            No employees found
                          </td>

                        </tr>

                      )}

                    </tbody>

                  </table>

                </div>

              </div>

            )}

          </div>

        </div>

      </div>

    </div>

  )
}

export default App