import React, { useState, useEffect } from 'react'
import { FileText, Download, Calendar, Users, GraduationCap } from 'lucide-react'
import { supabase } from '../../lib/supabase'

export function Reports() {
  const [reportType, setReportType] = useState<'admission' | 'enquiry' | 'overall'>('admission')
  const [loading, setLoading] = useState(false)
  const [reportData, setReportData] = useState<any[]>([])

  const generateReport = async () => {
    setLoading(true)
    try {
      let query;
      
      switch (reportType) {
        case 'admission':
          query = supabase
            .from('enrollments')
            .select(`
              *,
              student:users!student_id(full_name, email),
              course:courses(name, code, department:departments(name))
            `)
            .eq('status', 'approved')
          break;
            
        case 'enquiry':
          query = supabase
            .from('enrollments')
            .select(`
              *,
              student:users!student_id(full_name, email),
              course:courses(name, code, department:departments(name))
            `)
            .eq('status', 'pending')
          break;
            
        case 'overall':
          query = supabase
            .from('enrollments')
            .select(`
              *,
              student:users!student_id(full_name, email),
              course:courses(name, code, department:departments(name))
            `)
          break;
      }

      const { data, error } = await query.order('created_at', { ascending: false })
      
      if (error) throw error
      setReportData(data || [])
    } catch (error) {
      console.error('Error generating report:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    generateReport()
  }, [reportType])

  const exportReport = () => {
    const csvContent = [
      ['Student Name', 'Email', 'Course', 'Department', 'Status', 'Enrollment Date'],
      ...reportData.map(item => [
        item.student.full_name,
        item.student.email,
        item.course.name,
        item.course.department.name,
        item.status,
        new Date(item.enrollment_date).toLocaleDateString()
      ])
    ].map(row => row.join(',')).join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${reportType}_report_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <FileText className="h-6 w-6 text-gray-600" />
          <h2 className="text-xl font-semibold text-gray-900">Reports</h2>
        </div>
        <button
          onClick={exportReport}
          disabled={loading || reportData.length === 0}
          className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
        >
          <Download className="h-4 w-4" />
          <span>Export Report</span>
        </button>
      </div>

      {/* Report Type Selection */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Report Type</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { type: 'admission', label: 'Admission Report', icon: GraduationCap, description: 'Approved enrollments' },
            { type: 'enquiry', label: 'Enquiry Report', icon: Users, description: 'Pending enrollments' },
            { type: 'overall', label: 'Overall Report', icon: FileText, description: 'All enrollments' }
          ].map((report) => {
            const Icon = report.icon
            return (
              <button
                key={report.type}
                onClick={() => setReportType(report.type as any)}
                className={`p-4 border rounded-lg text-left transition-colors ${
                  reportType === report.type
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center space-x-3 mb-2">
                  <Icon className="h-6 w-6 text-blue-600" />
                  <span className="font-medium text-gray-900">{report.label}</span>
                </div>
                <p className="text-sm text-gray-600">{report.description}</p>
              </button>
            )
          })}
        </div>
      </div>

      {/* Report Data */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">
            {reportType === 'admission' && 'Admission Report'}
            {reportType === 'enquiry' && 'Enquiry Report'}
            {reportType === 'overall' && 'Overall Report'}
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            {reportData.length} records found
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : reportData.length === 0 ? (
          <div className="p-8 text-center">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Data Available</h3>
            <p className="text-gray-600">No records found for the selected report type.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Student
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Course
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Department
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {reportData.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {item.student.full_name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {item.student.email}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {item.course.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {item.course.code}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {item.course.department.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        item.status === 'approved' 
                          ? 'bg-green-100 text-green-800'
                          : item.status === 'rejected'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(item.enrollment_date).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}