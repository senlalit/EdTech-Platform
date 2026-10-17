
import React, { useEffect, useState } from "react"
import { useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { BookOpen, Clock3, GraduationCap, PlayCircle } from "lucide-react"
import { getUserEnrolledCourses } from "../../../services/operations/profileAPI"
import ProgressBar from "@ramonak/react-progress-bar"

const EnrolledCourses = () => {
  const { token } = useSelector((state) => state.auth)
  const [enrolledCourses, setEnrolledCourses] = useState(null)
  const [error, setError] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    let isMounted = true

    const getEnrolledCourses = async () => {
      try {
        const response = await getUserEnrolledCourses(token)

        if (isMounted) {
          setEnrolledCourses(Array.isArray(response) ? response : [])
        }
      } catch (err) {
        console.error("Unable to fetch enrolled courses:", err)

        if (isMounted) {
          setError(true)
          setEnrolledCourses([])
        }
      }
    }

    if (token) {
      getEnrolledCourses()
    } else {
      setEnrolledCourses([])
    }

    return () => {
      isMounted = false
    }
  }, [token])

  const openCourse = (course) => {
    const courseId = course?._id || course?.id

    if (!courseId) {
      console.error("Course ID is missing:", course)
      return
    }

    navigate(`/view-course/${courseId}`)
  }

  return (
    <div className="min-h-screen bg-richblack-900 px-4 py-8 text-richblack-5 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-3">
              <GraduationCap className="h-8 w-8 text-yellow-50" />
              <h1 className="text-3xl font-semibold text-richblack-5">
                My Learning
              </h1>
            </div>

            <p className="text-sm text-richblack-300 sm:text-base">
              Continue learning and track your course progress.
            </p>
          </div>

          {Array.isArray(enrolledCourses) && (
            <div className="rounded-full border border-richblack-600 bg-richblack-800 px-4 py-2 text-sm text-richblack-100">
              {enrolledCourses.length}{" "}
              {enrolledCourses.length === 1 ? "Course" : "Courses"} Enrolled
            </div>
          )}
        </div>

        {/* Loading */}
        {enrolledCourses === null && !error && (
          <div className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-xl border border-richblack-700 bg-richblack-800">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-richblack-600 border-t-yellow-50" />
            <p className="text-richblack-200">
              Loading your enrolled courses...
            </p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-center">
            <p className="mb-2 text-lg font-medium text-white">
              Unable to load your courses
            </p>
            <p className="text-sm text-richblack-200">
              Please refresh the page and try again.
            </p>
          </div>
        )}

        {/* Empty state */}
        {Array.isArray(enrolledCourses) &&
          enrolledCourses.length === 0 &&
          !error && (
            <div className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-richblack-700 bg-richblack-800 px-6 text-center">
              <div className="mb-4 rounded-full bg-richblack-700 p-5">
                <BookOpen className="h-10 w-10 text-yellow-50" />
              </div>

              <h2 className="mb-2 text-xl font-semibold">
                No courses yet
              </h2>

              <p className="mb-6 max-w-md text-sm text-richblack-300">
                Your enrolled courses will appear here. Explore the catalog
                and start learning something new.
              </p>

              <button
                onClick={() => navigate("/catalog")}
                className="rounded-lg bg-yellow-50 px-6 py-3 font-semibold text-richblack-900 transition hover:bg-yellow-100"
              >
                Explore Courses
              </button>
            </div>
          )}

        {/* Course cards */}
        {Array.isArray(enrolledCourses) &&
          enrolledCourses.length > 0 &&
          !error && (
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              {enrolledCourses.map((course, index) => {
                const progress = Math.min(
                  100,
                  Math.max(0, Number(course.progressPercentage) || 0)
                )

                return (
                  <article
                    key={course._id || course.id || index}
                    className="group overflow-hidden rounded-xl border border-richblack-700 bg-richblack-800 transition duration-300 hover:border-richblack-500 hover:shadow-xl"
                  >
                    <div className="flex flex-col gap-4 p-4 sm:flex-row sm:gap-5 sm:p-5">
                      {/* Thumbnail */}
                      <button
                        type="button"
                        onClick={() => openCourse(course)}
                        className="relative block aspect-video w-full shrink-0 overflow-hidden rounded-lg bg-richblack-700 text-left sm:w-44"
                        aria-label={`Open ${course.courseName || "course"}`}
                      >
                        {course.thumbnail ? (
                          <img
                            src={course.thumbnail}
                            alt={course.courseName || "Course thumbnail"}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full min-h-28 items-center justify-center">
                            <BookOpen className="h-10 w-10 text-richblack-300" />
                          </div>
                        )}

                        <div className="absolute inset-0 flex items-center justify-center bg-black/20 transition group-hover:bg-black/40">
                          <PlayCircle className="h-12 w-12 text-white drop-shadow-lg" />
                        </div>
                      </button>

                      {/* Course details */}
                      <div className="flex min-w-0 flex-1 flex-col">
                        <h2 className="mb-2 line-clamp-2 text-xl font-semibold text-richblack-5">
                          {course.courseName || "Untitled Course"}
                        </h2>

                        <p className="mb-4 line-clamp-2 text-sm leading-6 text-richblack-300">
                          {course.courseDescription ||
                            "Continue your learning journey."}
                        </p>

                        <div className="mt-auto flex items-center gap-2 text-sm text-richblack-200">
                          <Clock3 className="h-4 w-4 shrink-0 text-yellow-50" />
                          <span>
                            Duration: {course.totalDuration || "Not available"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Progress */}
                    <div className="border-t border-richblack-700 px-4 py-4 sm:px-5">
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <span className="text-sm text-richblack-200">
                          Course Progress
                        </span>
                        <span className="text-sm font-semibold text-yellow-50">
                          {progress}%
                        </span>
                      </div>

                      <ProgressBar
                        completed={progress}
                        height="8px"
                        isLabelVisible={false}
                        bgColor="#FFD60A"
                        baseBgColor="#424854"
                        borderRadius="999px"
                      />

                      <button
                        type="button"
                        onClick={() => openCourse(course)}
                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-yellow-50 px-4 py-3 font-semibold text-richblack-900 transition hover:bg-yellow-100"
                      >
                        <PlayCircle className="h-5 w-5" />
                        Continue Learning
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
      </div>
    </div>
  )
}

export default EnrolledCourses
