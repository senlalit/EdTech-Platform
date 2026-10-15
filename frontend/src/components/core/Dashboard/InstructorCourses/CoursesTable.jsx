
import { useState } from "react"
import { useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"

import {
  deleteCourse,
  fetchInstructorCourses,
} from "../../../../services/operations/courseDetailsAPI"

export default function CoursesTable({ courses = [], setCourses }) {
  const { token } = useSelector((state) => state.auth)
  const navigate = useNavigate()

  const [selectedCourse, setSelectedCourse] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState("")

  const safeCourses = Array.isArray(courses) ? courses : []

  const formatCourseDate = (date) => {
    if (!date) return "Date unavailable"

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable"
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
  }

  const handleDeleteCourse = async () => {
    if (!selectedCourse?._id || deleting) return

    try {
      setDeleting(true)
      setDeleteError("")

      await deleteCourse({ courseId: selectedCourse._id }, token)

      const updatedCourses = await fetchInstructorCourses(token)

      if (Array.isArray(updatedCourses)) {
        setCourses(updatedCourses)
        setSelectedCourse(null)
      } else {
        setDeleteError("Course list refresh nahi hui. Page refresh karke check karo.")
      }
    } catch (error) {
      console.error("Course deletion failed:", error)
      setDeleteError(error?.message || "Course delete nahi ho saka.")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <div className="overflow-x-auto rounded-xl border border-richblack-800">
        <table className="w-full text-left text-white">
          <thead>
            <tr className="border-b border-richblack-800">
              <th className="px-6 py-3">Courses</th>
              <th className="px-6 py-3">Duration</th>
              <th className="px-6 py-3">Price</th>
              <th className="px-6 py-3">Actions</th>
            </tr>
          </thead>

          <tbody>
            {safeCourses.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-10 text-center">
                  No courses found
                </td>
              </tr>
            ) : (
              safeCourses.map((course) => {
                const courseName =
                  typeof course?.courseName === "string"
                    ? course.courseName
                    : "Untitled Course"

                const description =
                  typeof course?.courseDescription === "string"
                    ? course.courseDescription
                    : "No description available"

                const isDraft = course?.status === "Draft"

                return (
                  <tr key={course._id} className="border-b border-richblack-800">
                    <td className="px-6 py-6">
                      <div className="flex min-w-[280px] items-start gap-4">
                        {course?.thumbnail ? (
                          <img
                            src={course.thumbnail}
                            alt={courseName}
                            className="h-20 w-32 shrink-0 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="flex h-20 w-32 shrink-0 items-center justify-center rounded-lg bg-richblack-700 text-xs">
                            No thumbnail
                          </div>
                        )}

                        <div>
                          <p className="font-semibold">{courseName}</p>
                          <p className="mt-1 text-sm text-richblack-300">
                            {description}
                          </p>
                          <p className="mt-2 text-xs text-richblack-300">
                            Created: {formatCourseDate(course?.createdAt)}
                          </p>
                          <span
                            className={`mt-2 inline-block rounded-full px-3 py-1 text-xs ${
                              isDraft
                                ? "bg-richblack-700 text-pink-100"
                                : "bg-richblack-700 text-yellow-100"
                            }`}
                          >
                            {isDraft ? "Draft" : "Published"}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-6 py-6">
                      2hr 30min
                    </td>

                    <td className="whitespace-nowrap px-6 py-6">
                      ₹{Number(course?.price) || 0}
                    </td>

                    <td className="px-6 py-6">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          disabled={!course?._id || deleting}
                          onClick={() =>
                            navigate(`/dashboard/edit-course/${course._id}`)
                          }
                          className="rounded-md bg-yellow-50 px-3 py-2 text-sm font-semibold text-richblack-900 disabled:opacity-50"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          disabled={!course?._id || deleting}
                          onClick={() => {
                            setDeleteError("")
                            setSelectedCourse(course)
                          }}
                          className="rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {selectedCourse && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/60 p-4">
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-md rounded-xl border border-richblack-700 bg-richblack-800 p-6"
          >
            <h2 className="text-xl font-semibold text-white">
              Delete course?
            </h2>

            <p className="mt-3 text-sm text-richblack-200">
              Are you sure you want to delete{" "}
              <strong>{selectedCourse.courseName || "this course"}</strong>?
              This action may permanently remove its associated data.
            </p>

            {deleteError && (
              <p className="mt-3 text-sm text-red-300">{deleteError}</p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => {
                  setSelectedCourse(null)
                  setDeleteError("")
                }}
                className="rounded-md bg-richblack-600 px-4 py-2 text-sm font-semibold text-white"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteCourse}
                className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
