import React, { useEffect, useState } from "react"
import { useSelector } from "react-redux"
import { useNavigate, Link } from "react-router-dom"
import { FiBookOpen, FiUsers, FiDollarSign, FiPlusCircle, FiArrowRight } from "react-icons/fi"

import { fetchInstructorCourses } from "../../../../services/operations/courseDetailsAPI"
import { getInstructorData } from "../../../../services/operations/profileAPI"
import InstructorChart from "./InstructorChart"

const Instructor = () => {
  const { token } = useSelector((state) => state.auth)
  const { user } = useSelector((state) => state.profile)

  const [loading, setLoading] = useState(true)
  const [instructorData, setInstructorData] = useState([])
  const [courses, setCourses] = useState([])

  const navigate = useNavigate()

  useEffect(() => {
    let isMounted = true

    const getCourseDataWithStats = async () => {
      if (!token) {
        setLoading(false)
        return
      }

      setLoading(true)

      try {
        const [instructorApiData, courseResult] = await Promise.all([
          getInstructorData(token),
          fetchInstructorCourses(token),
        ])

        if (!isMounted) return

        setInstructorData(
          Array.isArray(instructorApiData) ? instructorApiData : []
        )

        setCourses(Array.isArray(courseResult) ? courseResult : [])
      } catch (error) {
        console.error("INSTRUCTOR DASHBOARD ERROR:", error)

        if (isMounted) {
          setInstructorData([])
          setCourses([])
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    getCourseDataWithStats()

    return () => {
      isMounted = false
    }
  }, [token])

  const totalAmount = instructorData.reduce(
    (total, course) => total + (Number(course.totalAmountGenerated) || 0),
    0
  )

  const totalStudents = instructorData.reduce(
    (total, course) => total + (Number(course.totalStudentsEnrolled) || 0),
    0
  )

  if (loading) {
    return (
      <div className="flex min-h-[360px] items-center justify-center text-white">
        <div className="spinner" />
      </div>
    )
  }

  return (
    <div className="w-full text-white">
      {/* Welcome Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-richblack-400">
            Instructor Control Center
          </p>
          <h1 className="mt-1 text-3xl font-semibold text-richblack-5">
            Welcome back, {user?.firstName || "Instructor"} 👋
          </h1>
          <p className="mt-1 text-sm text-richblack-300">
            Track student enrollment trends, revenue metrics, and active curriculum.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/dashboard/add-course")}
          className="inline-flex items-center gap-2 rounded-xl bg-yellow-50 px-5 py-2.5 text-sm font-bold text-richblack-900 transition-all hover:bg-yellow-100 shadow-[0_0_14px_rgba(255,214,10,0.25)] active:scale-95"
        >
          <FiPlusCircle className="text-base" />
          <span>New Course</span>
        </button>
      </div>

      {courses.length > 0 ? (
        <div className="space-y-8">
          {/* Top 3 Metric Cards */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl border border-richblack-700 bg-richblack-800/90 p-6 backdrop-blur-md shadow-lg shadow-black/20">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-richblack-400">
                  Total Courses
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-200">
                  <FiBookOpen className="text-lg" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-bold text-richblack-5">
                {courses.length}
              </p>
              <p className="mt-1 text-xs text-richblack-300">
                Active published & draft modules
              </p>
            </div>

            <div className="rounded-2xl border border-richblack-700 bg-richblack-800/90 p-6 backdrop-blur-md shadow-lg shadow-black/20">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-richblack-400">
                  Total Students
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-caribbeangreen-500/10 text-caribbeangreen-100">
                  <FiUsers className="text-lg" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-bold text-richblack-5">
                {totalStudents.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-xs text-richblack-300">
                Lifetime enrolled students
              </p>
            </div>

            <div className="rounded-2xl border border-richblack-700 bg-richblack-800/90 p-6 backdrop-blur-md shadow-lg shadow-black/20 sm:col-span-2 lg:col-span-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-richblack-400">
                  Total Revenue
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-500/10 text-yellow-50">
                  <FiDollarSign className="text-lg" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-bold text-yellow-50">
                ₹{totalAmount.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-xs text-richblack-300">
                Gross course transactions
              </p>
            </div>
          </div>

          {/* Visualization & Recent Courses Grid */}
          <div className="grid grid-cols-1 gap-8 xl:grid-cols-2">
            {/* Chart Module */}
            <div className="rounded-2xl border border-richblack-700 bg-richblack-800/90 p-6 backdrop-blur-md shadow-lg shadow-black/20">
              <h2 className="mb-4 text-xl font-semibold text-richblack-5">
                Visual Analytics
              </h2>
              <InstructorChart courses={instructorData} />
            </div>

            {/* Recent Courses List */}
            <div className="rounded-2xl border border-richblack-700 bg-richblack-800/90 p-6 backdrop-blur-md shadow-lg shadow-black/20">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-richblack-5">
                    Your Courses
                  </h2>
                  <p className="text-xs text-richblack-400">
                    Quick glance at your top curriculum
                  </p>
                </div>

                <Link
                  to="/dashboard/my-courses"
                  className="inline-flex items-center gap-1 text-xs font-bold text-yellow-50 hover:underline"
                >
                  <span>View All</span>
                  <FiArrowRight />
                </Link>
              </div>

              <div className="space-y-3">
                {courses.slice(0, 4).map((course) => (
                  <div
                    key={course._id}
                    className="group flex items-center gap-4 rounded-xl border border-richblack-700/60 bg-richblack-900/50 p-3.5 transition-all hover:border-richblack-600 hover:bg-richblack-900/80"
                  >
                    {course.thumbnail ? (
                      <img
                        src={course.thumbnail}
                        alt={course.courseName || "Course thumbnail"}
                        className="h-14 w-20 shrink-0 rounded-lg object-cover ring-1 ring-richblack-700"
                      />
                    ) : (
                      <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-lg bg-richblack-800 text-xs text-richblack-400">
                        No image
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-richblack-5 group-hover:text-yellow-50 transition-colors">
                        {course.courseName || "Untitled Course"}
                      </p>

                      <div className="mt-1 flex items-center gap-3 text-xs text-richblack-300">
                        <span>
                          {course.studentsEnrolled?.length || 0} students
                        </span>
                        <span>•</span>
                        <span className="font-semibold text-yellow-50">
                          ₹{course.price ?? 0}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-richblack-700 bg-richblack-800/50 p-8 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-richblack-700 text-yellow-50">
            <FiBookOpen size={32} />
          </div>
          <h2 className="mb-2 text-xl font-bold text-richblack-5">
            You haven't created any courses yet
          </h2>
          <p className="mb-6 max-w-md text-sm text-richblack-300 leading-relaxed">
            Share your expertise with thousands of aspiring developers worldwide. Build a curriculum, upload video lessons, and monetize your knowledge.
          </p>
          <button
            type="button"
            onClick={() => navigate("/dashboard/add-course")}
            className="rounded-lg bg-yellow-50 px-6 py-2.5 text-sm font-semibold text-richblack-900 transition hover:bg-yellow-100 shadow-[0_0_12px_rgba(255,214,10,0.25)]"
          >
            Create Your First Course
          </button>
        </div>
      )}
    </div>
  )
}

export default Instructor
