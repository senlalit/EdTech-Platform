import React, { useEffect, useState } from "react"
import { useSelector } from "react-redux"
import { useNavigate, Link } from "react-router-dom"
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
      <div className="flex min-h-[300px] items-center justify-center text-white">
        <div className="spinner" />
      </div>
    )
  }

  return (
    <div className="text-white">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold">
          Hi {user?.firstName || "Instructor"}
        </h1>
        <p className="mt-2 text-richblack-300">
          Let's start something new
        </p>
      </div>

      {courses.length > 0 ? (
        <div className="space-y-8">
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <div className="rounded-xl border border-richblack-700 bg-richblack-800 p-5">
              <h2 className="mb-4 text-xl font-semibold">
                Course Statistics
              </h2>

              <InstructorChart courses={instructorData} />

              <div className="mt-6 space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-richblack-300">Total Courses</p>
                  <p className="font-semibold">{courses.length}</p>
                </div>

                <div className="flex items-center justify-between">
                  <p className="text-richblack-300">Total Students</p>
                  <p className="font-semibold">{totalStudents}</p>
                </div>

                <div className="flex items-center justify-between">
                  <p className="text-richblack-300">Total Income</p>
                  <p className="font-semibold">₹{totalAmount}</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-richblack-700 bg-richblack-800 p-5">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-xl font-semibold">Your Courses</h2>

                <Link
                  to="/dashboard/my-courses"
                  className="text-sm text-yellow-50 hover:underline"
                >
                  View all
                </Link>
              </div>

              <div className="space-y-4">
                {courses.slice(0, 3).map((course) => (
                  <div
                    key={course._id}
                    className="flex items-center gap-4 rounded-lg bg-richblack-700 p-3"
                  >
                    {course.thumbnail ? (
                      <img
                        src={course.thumbnail}
                        alt={course.courseName || "Course thumbnail"}
                        className="h-16 w-24 rounded-md object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-24 items-center justify-center rounded-md bg-richblack-600 text-xs">
                        No image
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">
                        {course.courseName || "Untitled Course"}
                      </p>

                      <p className="mt-1 text-sm text-richblack-300">
                        {course.studentsEnrolled?.length || 0} students
                      </p>

                      <p className="mt-1 text-sm text-yellow-50">
                        ₹{course.price ?? 0}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-richblack-700 bg-richblack-800 p-8 text-center">
          <h2 className="mb-3 text-xl font-semibold">
            You have not created any courses yet
          </h2>

          <p className="mb-6 text-richblack-300">
            Create your first course to start teaching.
          </p>

          <button
            type="button"
            onClick={() => navigate("/dashboard/addCourse")}
            className="rounded-lg bg-yellow-50 px-6 py-3 font-semibold text-richblack-900 hover:bg-yellow-100"
          >
            Create a Course
          </button>
        </div>
      )}
    </div>
  )
}

export default Instructor