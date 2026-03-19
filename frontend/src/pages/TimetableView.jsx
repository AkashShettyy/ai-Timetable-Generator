import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Calendar, Download, AlertTriangle, Edit3 } from 'lucide-react'
import { timetableAPI } from '../api/client'
import toast from 'react-hot-toast'

const TimetableView = () => {
  const { id } = useParams()
  const [timetable, setTimetable] = useState(null)
  const [conflicts, setConflicts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchTimetable()
  }, [id])

  const fetchTimetable = async () => {
    try {
      const [timetableRes, conflictsRes] = await Promise.all([
        timetableAPI.get(id),
        timetableAPI.checkConflicts(id)
      ])
      
      setTimetable(timetableRes.data)
      setConflicts(conflictsRes.data.conflicts)
    } catch (error) {
      toast.error('Failed to load timetable')
    } finally {
      setLoading(false)
    }
  }

  const exportPDF = async () => {
    try {
      const response = await timetableAPI.exportPDF(id)
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `timetable_${timetable.name}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      toast.success('PDF exported successfully')
    } catch (error) {
      toast.error('Failed to export PDF')
    }
  }

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const timeSlots = ['9:00-10:00', '10:00-11:00', '11:00-12:00', '12:00-13:00', '14:00-15:00', '15:00-16:00', '16:00-17:00']

  const getEntryForSlot = (day, time) => {
    return timetable?.entries?.find(entry => 
      entry.time_slot.day.toLowerCase() === day.toLowerCase() &&
      `${entry.time_slot.start_time.slice(0,5)}-${entry.time_slot.end_time.slice(0,5)}` === time
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Calendar className="h-6 w-6 text-primary-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {timetable?.name}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Semester {timetable?.semester} • {timetable?.academic_year}
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          {conflicts.length > 0 && (
            <div className="flex items-center space-x-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              <span className="text-sm font-medium">{conflicts.length} conflicts</span>
            </div>
          )}
          <button onClick={exportPDF} className="btn-secondary">
            <Download className="h-4 w-4 mr-2" />
            Export PDF
          </button>
        </div>
      </div>

      {/* Timetable Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-6 overflow-x-auto"
      >
        <div className="min-w-full">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="border border-gray-300 dark:border-gray-600 p-3 bg-gray-50 dark:bg-gray-700 text-left font-medium text-gray-900 dark:text-white">
                  Time
                </th>
                {days.map(day => (
                  <th key={day} className="border border-gray-300 dark:border-gray-600 p-3 bg-gray-50 dark:bg-gray-700 text-center font-medium text-gray-900 dark:text-white">
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {timeSlots.map(time => (
                <tr key={time}>
                  <td className="border border-gray-300 dark:border-gray-600 p-3 bg-gray-50 dark:bg-gray-700 font-medium text-gray-900 dark:text-white">
                    {time}
                  </td>
                  {days.map(day => {
                    const entry = getEntryForSlot(day, time)
                    return (
                      <td key={`${day}-${time}`} className="border border-gray-300 dark:border-gray-600 p-2 h-24 relative group">
                        {entry ? (
                          <div className="bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-700 rounded p-2 h-full">
                            <div className="text-xs font-semibold text-primary-800 dark:text-primary-200">
                              {entry.course.course_code}
                            </div>
                            <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                              {entry.faculty.user.first_name} {entry.faculty.user.last_name}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-500">
                              {entry.room.room_number}
                            </div>
                            <button className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Edit3 className="h-3 w-3 text-gray-400 hover:text-gray-600" />
                            </button>
                          </div>
                        ) : (
                          <div className="h-full flex items-center justify-center text-gray-300 dark:text-gray-600">
                            <span className="text-xs">Free</span>
                          </div>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Conflicts Panel */}
      {conflicts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <AlertTriangle className="h-5 w-5 text-red-500 mr-2" />
            Detected Conflicts
          </h3>
          <div className="space-y-3">
            {conflicts.map((conflict, index) => (
              <div key={index} className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-lg p-3">
                <div className="flex items-start space-x-3">
                  <div className={`w-2 h-2 rounded-full mt-2 ${
                    conflict.severity === 'high' ? 'bg-red-500' : 
                    conflict.severity === 'medium' ? 'bg-yellow-500' : 'bg-blue-500'
                  }`}></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-red-800 dark:text-red-200 capitalize">
                      {conflict.type.replace('_', ' ')}
                    </p>
                    <p className="text-sm text-red-700 dark:text-red-300 mt-1">
                      {conflict.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  )
}

export default TimetableView