
import { BookOpen, Clock, DollarSign, Users } from 'lucide-react'
import { Course } from '../../types';

interface CourseCardProps {
  course: Course & { department_name: string }
  onEnroll: (courseId: string) => void
  isEnrolled?: boolean
}

export function CourseCard({ course, onEnroll, isEnrolled = false }: CourseCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              {course.name}
            </h3>
            <p className="text-sm text-gray-600">
              {course.code} • {course.department_name}
            </p>
          </div>
          <div className="flex items-center space-x-1 text-sm text-green-600">
            <DollarSign className="h-4 w-4" />
            <span className="font-medium">${course.fee}</span>
          </div>
        </div>

        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {course.description}
        </p>

        <div className="flex items-center space-x-4 text-sm text-gray-500 mb-4">
          <div className="flex items-center space-x-1">
            <Clock className="h-4 w-4" />
            <span>{course.credits} Credits</span>
          </div>
          <div className="flex items-center space-x-1">
            <Users className="h-4 w-4" />
            <span>{course.enrolled_count}/{course.max_capacity}</span>
          </div>
        </div>

        <button
          onClick={() => onEnroll(course.id)}
          disabled={isEnrolled || course.enrolled_count >= course.max_capacity}
          className={`w-full py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
            isEnrolled
              ? 'bg-green-100 text-green-700 cursor-not-allowed'
              : course.enrolled_count >= course.max_capacity
              ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          {isEnrolled
            ? 'Already Enrolled'
            : course.enrolled_count >= course.max_capacity
            ? 'Course Full'
            : 'Enroll Now'}
        </button>
      </div>
    </div>
  )
}