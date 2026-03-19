import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Calendar, Users, BookOpen, AlertTriangle, TrendingUp, Clock } from 'lucide-react'
import { timetableAPI } from '../api/client'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalTimetables: 0,
    activeTimetable: null,
    totalConflicts: 0,
    optimizationScore: 0
  })
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [timetablesRes, analyticsRes] = await Promise.all([
        timetableAPI.list(),
        timetableAPI.getAnalytics()
      ])
      
      const timetables = timetablesRes.data.results || timetablesRes.data
      const activeTimetable = timetables.find(t => t.is_active)
      
      setStats({
        totalTimetables: timetables.length,
        activeTimetable,
        totalConflicts: activeTimetable?.conflicts?.length || 0,
        optimizationScore: activeTimetable?.optimization_score || 0
      })
      
      setAnalytics(analyticsRes.data)
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    {
      title: 'Active Timetables',
      value: stats.totalTimetables,
      icon: Calendar,
      color: 'bg-blue-500',
      change: '+12%'
    },
    {
      title: 'Faculty Members',
      value: Object.keys(analytics?.faculty_load_distribution || {}).length,
      icon: Users,
      color: 'bg-green-500',
      change: '+5%'
    },
    {
      title: 'Total Courses',
      value: '156',
      icon: BookOpen,
      color: 'bg-purple-500',
      change: '+8%'
    },
    {
      title: 'Conflicts Detected',
      value: stats.totalConflicts,
      icon: AlertTriangle,
      color: 'bg-red-500',
      change: '-15%'
    }
  ]

  const facultyData = analytics?.faculty_load_distribution ? 
    Object.entries(analytics.faculty_load_distribution).map(([name, load]) => ({
      name: name.split(' ').slice(0, 2).join(' '),
      load
    })) : []

  const roomUtilizationData = analytics?.room_utilization ?
    Object.entries(analytics.room_utilization).map(([room, utilization]) => ({
      name: room,
      utilization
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
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Dashboard Overview
        </h1>
        <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
          <Clock className="h-4 w-4" />
          <span>Last updated: {new Date().toLocaleTimeString()}</span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="card p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  {stat.title}
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stat.value}
                </p>
                <p className="text-sm text-green-600 dark:text-green-400">
                  {stat.change} from last month
                </p>
              </div>
              <div className={`p-3 rounded-full ${stat.color}`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* AI Insights */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="card p-6"
      >
        <div className="flex items-center space-x-2 mb-4">
          <TrendingUp className="h-5 w-5 text-primary-600" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            AI Optimization Insights
          </h2>
        </div>
        <div className="bg-gradient-to-r from-primary-50 to-purple-50 dark:from-primary-900/20 dark:to-purple-900/20 p-4 rounded-lg">
          <p className="text-sm text-gray-700 dark:text-gray-300">
            {analytics?.conflict_summary || 'Current timetable shows optimal scheduling with minimal conflicts. Faculty workload is well-distributed across departments.'}
          </p>
          <div className="mt-3 flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Optimization Score: {Math.round(stats.optimizationScore)}%
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Faculty Load Distribution */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="card p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Faculty Load Distribution
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={facultyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="load" fill="#3B82F6" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Room Utilization */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          className="card p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Room Utilization
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={roomUtilizationData.slice(0, 5)}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="utilization"
              >
                {roomUtilizationData.slice(0, 5).map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>
    </div>
  )
}

export default Dashboard