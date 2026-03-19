import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Users, Clock, BookOpen, Calendar } from 'lucide-react'
import { timetableAPI } from '../api/client'

const FacultyPortal = () => {
  const [schedule, setSchedule] = useState([])
  const [workload, setWorkload] = useState({ total: 0, breakdown: [] })

  useEffect(() => {
    // Mock data - replace with actual API calls
    setSchedule([
      { day: 'Monday', time: '9:00-10:00', course: 'CS101', room: 'A101' },
      { day: 'Tuesday', time: '10:00-11:00', course: 'CS102', room: 'B201' },
      { day: 'Wednesday', time: '11:00-12:00', course: 'CS103', room: 'C301' },
    ])
    setWorkload({ total: 18, breakdown: [
      { course: 'CS101', hours: 6 },
      { course: 'CS102', hours: 6 },
      { course: 'CS103', hours: 6 }
    ]})
  }, [])

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
        <Users className="h-6 w-6 mr-2 text-primary-600" />
        Faculty Portal
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Schedule */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-6"
        >
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <Calendar className="h-5 w-5 mr-2" />
            My Schedule
          </h2>
          <div className="space-y-3">
            {schedule.map((item, index) => (
              <div key={index} className="bg-primary-50 dark:bg-primary-900/20 p-3 rounded-lg">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-medium text-primary-800 dark:text-primary-200">
                      {item.course}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {item.day} • {item.time}
                    </p>
                  </div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {item.room}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Workload Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card p-6"
        >
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <Clock className="h-5 w-5 mr-2" />
            Workload Summary
          </h2>
          <div className="text-center mb-4">
            <p className="text-3xl font-bold text-primary-600">{workload.total}</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">Hours per week</p>
          </div>
          <div className="space-y-2">
            {workload.breakdown.map((item, index) => (
              <div key={index} className="flex justify-between items-center">
                <span className="text-sm text-gray-700 dark:text-gray-300">{item.course}</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">{item.hours}h</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default FacultyPortal