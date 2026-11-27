import { useState } from "react"
import { useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import {
  FiEdit2,
  FiTrash2,
  FiClock,
  FiCalendar,
  FiCheckCircle,
  FiClock as FiDraftClock,
} from "react-icons/fi"

import {
  deleteCourse,
  fetchInstructorCourses,
} from "../../../../services/operations/courseDetailsAPI"
import ConfirmationModal from "../../../common/ConfirmationModal"

export default function CoursesTable({ courses = [], setCourses }) {
  const { token } = useSelector((state) => state.auth)
  const navigate = useNavigate()

  const [selectedCourse, setSelectedCourse] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState("")

  const safeCourses = Array.isArray(courses) ? courses : []

  const formatCourseDate = (date, fallbackId) => {
    let parsedDate = null
    if (date) {
      const d = new Date(date)
      if (!Number.isNaN(d.getTime())) {
        parsedDate = d
      }
    }

    // Fallback: extract timestamp from MongoDB ObjectId so date is never unavailable
    if (
      !parsedDate &&
      fallbackId &&
      typeof fallbackId === "string" &&
      fallbackId.length >= 8
    ) {
      try {
        const timestamp = parseInt(fallbackId.substring(0, 8), 16) * 1000
        const d = new Date(timestamp)
        if (!Number.isNaN(d.getTime())) {
          parsedDate = d
        }
      } catch (err) {
        // ignore
      }
    }

    if (!parsedDate) {
      parsedDate = new Date()
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
  }

  const handleDeleteCourse = async () => {
    if (!selectedCourse?._id || deleting) return

    const courseIdToDelete = selectedCourse._id

    try {
      setDeleting(true)
      setDeleteError("")

      const isDeleted = await deleteCourse({ courseId: courseIdToDelete }, token)

      if (isDeleted) {
        // Immediate optimistic UI update so row vanishes instantly
        setCourses((prevCourses) =>
          prevCourses.filter((course) => course._id !== courseIdToDelete)
        )
        setSelectedCourse(null)

        // Sync with backend to ensure fresh state
        const updatedCourses = await fetchInstructorCourses(token)
        if (Array.isArray(updatedCourses)) {
          setCourses(updatedCourses)
        }
      } else {
        setDeleteError("Could not delete course. Please try again.")
      }
    } catch (error) {
      console.error("Course deletion failed:", error)
      setDeleteError(error?.message || "Could not delete course.")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <div className="overflow-x-auto rounded-2xl border border-richblack-700 bg-richblack-800/90 shadow-xl backdrop-blur-md">
        <table className="w-full text-left text-white border-collapse">
          <thead>
            <tr className="border-b border-richblack-700/80 bg-richblack-900/40 text-xs font-semibold uppercase tracking-wider text-richblack-300">
              <th className="px-6 py-4">Course Info</th>
              <th className="px-6 py-4">Duration</th>
              <th className="px-6 py-4">Price</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-richblack-700/60">
            {safeCourses.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-sm text-richblack-300">
                  No courses published yet.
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
                    : "No description provided"

                const isDraft = course?.status === "Draft"

                return (
                  <tr
                    key={course._id}
                    className="transition-colors hover:bg-richblack-700/30"
                  >
                    {/* Course details */}
                    <td className="px-6 py-5">
                      <div className="flex min-w-[280px] items-start gap-4">
                        {course?.thumbnail ? (
                          <img
                            src={course.thumbnail}
                            alt={courseName}
                            className="h-20 w-32 shrink-0 rounded-xl object-cover ring-1 ring-richblack-700"
                          />
                        ) : (
                          <div className="flex h-20 w-32 shrink-0 items-center justify-center rounded-xl bg-richblack-700 text-xs text-richblack-400">
                            No thumbnail
                          </div>
                        )}

                        <div className="min-w-0 flex-1 space-y-1">
                          <p className="font-semibold text-base text-richblack-5 line-clamp-1">
                            {courseName}
                          </p>
                          <p className="line-clamp-2 text-xs text-richblack-300 leading-relaxed">
                            {description}
                          </p>

                          <div className="flex flex-wrap items-center gap-3 pt-1">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                isDraft
                                  ? "bg-pink-900/30 text-pink-200 ring-1 ring-pink-500/30"
                                  : "bg-caribbeangreen-900/30 text-caribbeangreen-100 ring-1 ring-caribbeangreen-200/30"
                              }`}
                            >
                              {isDraft ? (
                                <>
                                  <FiDraftClock className="text-xs" /> Draft
                                </>
                              ) : (
                                <>
                                  <FiCheckCircle className="text-xs" /> Published
                                </>
                              )}
                            </span>

                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-richblack-400">
                              <span className="flex items-center gap-1">
                                <FiCalendar className="text-richblack-400 text-xs" />
                                <span>Created:</span>
                                <strong className="text-richblack-200">
                                  {formatCourseDate(course?.createdAt, course?._id)}
                                </strong>
                              </span>
                              <span className="text-richblack-600">•</span>
                              <span className="flex items-center gap-1">
                                <FiClock className="text-richblack-400 text-xs" />
                                <span>Last Edited:</span>
                                <strong className="text-richblack-200">
                                  {formatCourseDate(
                                    course?.updatedAt || course?.createdAt,
                                    course?._id
                                  )}
                                </strong>
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Duration */}
                    <td className="whitespace-nowrap px-6 py-5 text-sm text-richblack-200">
                      <div className="flex items-center gap-1.5">
                        <FiClock className="text-yellow-50 text-xs" />
                        <span>{course.totalDuration || "2h 30m"}</span>
                      </div>
                    </td>

                    {/* Price */}
                    <td className="whitespace-nowrap px-6 py-5 text-base font-bold text-yellow-50">
                      ₹{Number(course?.price) || 0}
                    </td>

                    {/* Actions */}
                    <td className="whitespace-nowrap px-6 py-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          disabled={!course?._id || deleting}
                          onClick={() =>
                            navigate(`/dashboard/edit-course/${course._id}`)
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-yellow-50/40 bg-yellow-900/20 px-3 py-1.5 text-xs font-semibold text-yellow-50 transition-colors hover:bg-yellow-50 hover:text-richblack-900 disabled:opacity-50"
                          title="Edit Course"
                        >
                          <FiEdit2 size={13} />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          disabled={!course?._id || deleting}
                          onClick={() => {
                            setDeleteError("")
                            setSelectedCourse(course)
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-pink-500/30 bg-pink-900/20 px-3 py-1.5 text-xs font-semibold text-pink-200 transition-colors hover:bg-pink-600 hover:text-white disabled:opacity-50"
                          title="Delete Course"
                        >
                          <FiTrash2 size={13} />
                          <span>Delete</span>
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
        <ConfirmationModal
          modalData={{
            text1: "Delete this course permanently?",
            text2: deleteError
              ? `${deleteError} Please try again.`
              : `Are you sure you want to delete "${selectedCourse.courseName || "this course"}"? All modules, video lectures, and student enrollments will be permanently removed.`,
            btn1Text: deleting ? "Deleting..." : "Confirm Delete",
            btn2Text: "Cancel",
            btn1Handler: handleDeleteCourse,
            btn2Handler: () => {
              if (!deleting) {
                setSelectedCourse(null)
                setDeleteError("")
              }
            },
          }}
        />
      )}
    </>
  )
}
