import { useEffect, useState } from "react"
import { useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { VscAdd } from "react-icons/vsc"
import { FiBookOpen } from "react-icons/fi"

import { fetchInstructorCourses } from "../../../services/operations/courseDetailsAPI"
import CoursesTable from "./InstructorCourses/CoursesTable"

export default function MyCourses() {
  const { token } = useSelector((state) => state.auth)
  const navigate = useNavigate()
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCourses = async () => {
      setLoading(true)
      const result = await fetchInstructorCourses(token)

      if (Array.isArray(result)) {
        setCourses(result)
      }
      setLoading(false)
    }

    fetchCourses()
  }, [token])

  return (
    <div className="w-full text-richblack-5">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-richblack-400">
            Curriculum Management
          </p>
          <div className="mt-1 flex items-baseline gap-3">
            <h1 className="text-3xl font-semibold text-richblack-5">My Courses</h1>
            <span className="text-sm font-medium text-richblack-300">
              ({courses.length} {courses.length === 1 ? "course" : "courses"})
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate("/dashboard/add-course")}
          className="inline-flex items-center gap-2 rounded-xl bg-yellow-50 px-5 py-2.5 text-sm font-bold text-richblack-900 transition-all hover:bg-yellow-100 shadow-[0_0_14px_rgba(255,214,10,0.25)] active:scale-95"
        >
          <VscAdd className="text-base" />
          <span>New Course</span>
        </button>
      </div>

      {/* Courses List Table */}
      {loading ? (
        <div className="flex min-h-[300px] items-center justify-center">
          <div className="spinner" />
        </div>
      ) : courses.length > 0 ? (
        <CoursesTable courses={courses} setCourses={setCourses} />
      ) : (
        <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-dashed border-richblack-700 bg-richblack-800/50 p-8 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-richblack-700 text-yellow-50">
            <FiBookOpen size={30} />
          </div>
          <h2 className="mb-2 text-xl font-bold text-richblack-5">
            No courses found
          </h2>
          <p className="mb-6 max-w-sm text-sm text-richblack-300">
            You haven't uploaded any courses yet. Start building your syllabus now.
          </p>
          <button
            type="button"
            onClick={() => navigate("/dashboard/add-course")}
            className="rounded-lg bg-yellow-50 px-6 py-2.5 text-sm font-semibold text-richblack-900 transition hover:bg-yellow-100 shadow-[0_0_12px_rgba(255,214,10,0.25)]"
          >
            Create Course
          </button>
        </div>
      )}
    </div>
  )
}
