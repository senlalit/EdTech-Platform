
import { useEffect, useState } from "react"
import { useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { VscAdd } from "react-icons/vsc"

import { fetchInstructorCourses } from "../../../services/operations/courseDetailsAPI"
import CoursesTable from "./InstructorCourses/CoursesTable"

export default function MyCourses() {
  const { token } = useSelector((state) => state.auth)
  const navigate = useNavigate()
  const [courses, setCourses] = useState([])

  useEffect(() => {
    const fetchCourses = async () => {
      const result = await fetchInstructorCourses(token)

      if (Array.isArray(result)) {
        setCourses(result)
      }
    }

    fetchCourses()
  }, [token])

  return (
    <div className="text-richblack-5">
      <div className="mb-14 flex items-center justify-between">
        <h1 className="text-3xl font-medium">My Courses</h1>

        <button
          type="button"
          onClick={() => navigate("/dashboard/add-course")}
          className="flex items-center gap-2 rounded-md bg-yellow-50 px-4 py-2 font-semibold text-richblack-900"
        >
          <VscAdd />
          Add Course
        </button>
      </div>

      {courses.length > 0 ? (
        <CoursesTable courses={courses} setCourses={setCourses} />
      ) : (
        <p className="py-10 text-center text-richblack-100">
          No courses found
        </p>
      )}
    </div>
  )
}
