import React, { useState, useEffect } from 'react'
import { BookOpen, GraduationCap, Award, TrendingUp } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import { CourseCard } from './CourseCard'
import { EnrollmentHistory } from './EnrollmentHistory'
import { ProfileSettings } from './ProfileSettings'

export function StudentDashboard() {
  const [activeTab, setActiveTab] = useState('courses')
  const [courses, setCourses] = useState<any[]>([])
  const [enrollments, setEnrollments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  useEffect(() => {
    fetchData()
  }, [user])

  const fetchData = async () => {
    if (!user) return

    try {
      // Fetch available courses
      const { data: coursesData, error: coursesError } = await supabase
        .from('courses')
        .select(`
          *,
          department:departments(name)
        `)
        .eq('is_active', true)

      if (coursesError) throw coursesError

      // Fetch user's enrollments
      const { data: enrollmentsData, error: enrollmentsError } = await supabase
        .from('enrollments')
        .select('course_id, status')
        .eq('student_id', user.id)

      if (enrollmentsError) throw enrollmentsError

      setCourses(coursesData || [])
      setEnrollments(enrollmentsData || [])
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleEnroll = async (courseId: string) => {
    if (!user) return

    try {
      const { error } = await supabase
        .from('enrollments')
        .insert({
          student_id: user.id,
          course_id: courseId,
          enrollment_date: new Date().toISOString(),
          status: 'pending',
          documents_submitted: false,
          test_completed: false
        })

      if (error) throw error

      // Refresh data
      fetchData()
    } catch (error) {
      console.error('Error enrolling:', error)
    }
  }

  const enrolledCourseIds = enrollments.map(e => e.course_id)

  const renderContent = () => {
    switch (activeTab) {
      case 'courses':
        return (
          <div className="space-y-6">
            <div className="flex items-center space-x-2">
              <BookOpen className="h-6 w-6 text-gray-600" />
              <h2 className="text-xl font-semibold text-gray-900">Available Courses</h2>
            </div>
            
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {courses.map(course => (
                  <CourseCard
                    key={course.id}
                    course={{
                      ...course,
                      department_name: course.department.name
                    }}
                    onEnroll={handleEnroll}
                    isEnrolled={enrolledCourseIds.includes(course.id)}
                  />
                ))}
              </div>
            )}
          </div>
        )

      case 'enrollments':
        const myEnrollments = courses.filter(course => 
          enrolledCourseIds.includes(course.id)
        )

        return (
          <div className="space-y-6">
            <div className="flex items-center space-x-2">
              <GraduationCap className="h-6 w-6 text-gray-600" />
              <h2 className="text-xl font-semibold text-gray-900">My Enrollments</h2>
            </div>

            {myEnrollments.length === 0 ? (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
                <GraduationCap className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Enrollments</h3>
                <p className="text-gray-600">You haven't enrolled in any courses yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {myEnrollments.map(course => {
                  const enrollment = enrollments.find(e => e.course_id === course.id)
                  return (
                    <div key={course.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {course.name}
                      </h3>
                      <p className="text-sm text-gray-600 mb-4">
                        {course.code} • {course.department.name}
                      </p>
                      <div className="flex justify-between items-center">
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          enrollment?.status === 'approved' 
                            ? 'bg-green-100 text-green-800'
                            : enrollment?.status === 'rejected'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {enrollment?.status || 'pending'}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )

      case 'profile':
        return <ProfileSettings />

      case 'history':
        return <EnrollmentHistory />

      default:
        return null
    }
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-sm border-r border-gray-200">
        <nav className="mt-8 px-4">
          <ul className="space-y-2">
            {[
              { id: 'courses', label: 'Available Courses', icon: BookOpen },
              { id: 'enrollments', label: 'My Enrollments', icon: GraduationCap },
              { id: 'profile', label: 'Profile Settings', icon: Award },
              { id: 'history', label: 'Enrollment History', icon: TrendingUp },
            ].map((item) => {
              const Icon = item.icon
              return (
                <li key={item.id}>
                  <button
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 text-left text-sm font-medium rounded-lg transition-colors ${
                      activeTab === item.id
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-6">
          {renderContent()}
        </main>
      </div>
    </div>
  )
}