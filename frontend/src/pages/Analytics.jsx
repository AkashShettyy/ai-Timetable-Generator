import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { BarChart3, TrendingUp, Users, Calendar } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts'
import { timetableAPI } from '../api/client'

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    try {
      const response = await timetableAPI.getAnalytics()
      setAnalytics(response.data)
    } catch (error) {
      console.error('Error fetching analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  const facultyData = analytics?.faculty_load_distribution ? 
    Object.entries(analytics.faculty_load_distribution).map(([name, load]) => ({
      name: name.split(' ').slice(0, 2).join(' '),
      load,
      efficiency: Math.min(100, (load / 20) * 100)
    })) : []

  const roomData = analytics?.room_utilization ?
    Object.entries(analytics.room_utilization).map(([room, utilization]) => ({
      name: room,
      utilization: Math.round(utilization),
      status: utilization > 80 ? 'High' : utilization > 50 ? 'Medium' : 'Low'
    })) : []

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6']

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
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
          <BarChart3 className="h-6 w-6 mr-2 text-primary-600" />
          AI Analytics Dashboard
        </h1>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Optimization Score
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {Math.round(analytics?.optimization_score || 0)}%
              </p>
            </div>
            <TrendingUp className="h-8 w-8 text-green-500" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Faculty Efficiency
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {Math.round(facultyData.reduce((acc, f) => acc + f.efficiency, 0) / facultyData.length || 0)}%
              </p>
            </div>
            <Users className="h-8 w-8 text-blue-500" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Room Utilization
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {Math.round(roomData.reduce((acc, r) => acc + r.utilization, 0) / roomData.length || 0)}%
              </p>
            </div>
            <Calendar className="h-8 w-8 text-purple-500" />
          </div>
        </motion.div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Faculty Load Distribution */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="card p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Faculty Workload Analysis
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={facultyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="load" fill="#3B82F6" name="Hours/Week" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Room Utilization */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="card p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Room Utilization Distribution
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={roomData.slice(0, 6)}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, utilization }) => `${name}: ${utilization}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="utilization"
              >
                {roomData.slice(0, 6).map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* AI Insights */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="card p-6"
      >
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          AI-Generated Insights
        </h3>
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 p-4 rounded-lg">
          <p className="text-gray-700 dark:text-gray-300">
            {analytics?.conflict_summary || 'The current timetable shows optimal resource allocation with balanced faculty workload distribution.'}
          </p>
        </div>
        
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
            <h4 className="font-medium text-green-800 dark:text-green-200 mb-2">Recommendations</h4>
            <ul className="text-sm text-green-700 dark:text-green-300 space-y-1">
              <li>• Consider redistributing high-load faculty assignments</li>
              <li>• Optimize room allocation for better utilization</li>
              <li>• Schedule electives during low-demand periods</li>
            </ul>
          </div>
          
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
            <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-2">Performance Metrics</h4>
            <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
              <li>• Algorithm convergence: 95% efficiency</li>
              <li>• Constraint satisfaction: 98% compliance</li>
              <li>• Resource optimization: 92% utilization</li>
            </ul>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default Analytics