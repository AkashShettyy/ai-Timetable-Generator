import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { timetableAPI, courseAPI, facultyAPI, studentAPI } from '../api/client'

export default function AdminDashboard() {
  const { user, logout } = useAuth()
  const [stats, setStats] = useState({})
  const [timetables, setTimetables] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      const [coursesRes, facultyRes, studentsRes, timetablesRes] = await Promise.all([
        courseAPI.list(),
        facultyAPI.list(),
        studentAPI.list(),
        timetableAPI.list()
      ])

      setStats({
        courses: coursesRes.data.results?.length || coursesRes.data.length || 0,
        faculty: facultyRes.data.results?.length || facultyRes.data.length || 0,
        students: studentsRes.data.results?.length || studentsRes.data.length || 0,
        timetables: timetablesRes.data.results?.length || timetablesRes.data.length || 0
      })

      setTimetables(timetablesRes.data.results || timetablesRes.data || [])
    } catch (error) {
      console.error('Error loading dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const generateTimetable = async () => {
    try {
      const response = await timetableAPI.generate({
        name: `Timetable ${new Date().toLocaleDateString()}`,
        semester: 1,
        academic_year: '2024-25',
        course_ids: [1, 2, 3, 4, 5]
      })
      alert('Timetable generated successfully!')
      loadDashboardData()
    } catch (error) {
      alert('Error generating timetable: ' + (error.response?.data?.error || error.message))
    }
  }

  if (loading) return <div className="p-8">Loading...</div>

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold">Admin Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">Welcome, {user.first_name || user.username}</span>
              <button
                onClick={logout}
                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-medium text-gray-900">Total Courses</h3>
            <p className="text-3xl font-bold text-blue-600">{stats.courses}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-medium text-gray-900">Faculty Members</h3>
            <p className="text-3xl font-bold text-green-600">{stats.faculty}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-medium text-gray-900">Students</h3>
            <p className="text-3xl font-bold text-purple-600">{stats.students}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-medium text-gray-900">Timetables</h3>
            <p className="text-3xl font-bold text-orange-600">{stats.timetables}</p>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-medium text-gray-900">Timetable Management</h2>
              <button
                onClick={generateTimetable}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                Generate New Timetable
              </button>
            </div>
          </div>
          <div className="p-6">
            {timetables.length === 0 ? (
              <p className="text-gray-500">No timetables created yet.</p>
            ) : (
              <div className="space-y-4">
                {timetables.map((timetable) => (
                  <div key={timetable.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-medium">{timetable.name}</h3>
                        <p className="text-sm text-gray-600">
                          Semester {timetable.semester} - {timetable.academic_year}
                        </p>
                        <p className="text-sm text-gray-600">
                          Score: {timetable.optimization_score?.toFixed(2) || 'N/A'}%
                        </p>
                      </div>
                      <div className="flex space-x-2">
                        {timetable.is_active && (
                          <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm">
                            Active
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}