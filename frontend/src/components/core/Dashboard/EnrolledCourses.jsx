import React, { useEffect, useState } from "react"
import { useSelector } from "react-redux"
import { useNavigate, Link } from "react-router-dom"
import { BookOpen, Clock3, GraduationCap, PlayCircle, CheckCircle2 } from "lucide-react"
import { FiChevronRight } from "react-icons/fi"
import ProgressBar from "@ramonak/react-progress-bar"
import { getUserEnrolledCourses } from "../../../services/operations/profileAPI"

const EnrolledCourses = () => {
  const { token } = useSelector((state) => state.auth)
  const [enrolledCourses, setEnrolledCourses] = useState(null)
  const [error, setError] = useState(false)
  const [filterTab, setFilterTab] = useState("all") // all, in-progress, completed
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

  const filteredCourses = Array.isArray(enrolledCourses)
    ? enrolledCourses.filter((course) => {
        const progress = Number(course.progressPercentage) || 0
        if (filterTab === "in-progress") return progress < 100
        if (filterTab === "completed") return progress >= 100
        return true
      })
    : []

  return (
    <div className="w-full text-richblack-5 space-y-8">
      {/* Breadcrumb Navigation relative to Navbar */}
      <nav className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-richblack-400">
        <Link to="/" className="hover:text-yellow-50 transition-colors">
          Home
        </Link>
        <FiChevronRight className="text-[10px]" />
        <span>Dashboard</span>
        <FiChevronRight className="text-[10px]" />
        <span className="text-yellow-50">Enrolled Courses</span>
      </nav>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-900/30 text-yellow-50 ring-1 ring-yellow-50/30">
              <GraduationCap className="h-6 w-6" />
            </div>
            <h1 className="text-3xl font-extrabold text-richblack-5 tracking-tight">
              Enrolled Courses
            </h1>
          </div>
          <p className="text-sm text-richblack-300">
            Resume your lessons and track completion across enrolled topics.
          </p>
        </div>

        {Array.isArray(enrolledCourses) && (
          <div className="rounded-full border border-richblack-700 bg-richblack-800 px-4 py-1.5 text-xs font-semibold text-richblack-200 shadow-sm">
            {enrolledCourses.length}{" "}
            {enrolledCourses.length === 1 ? "Course" : "Courses"} Total
          </div>
        )}
      </div>

      {/* Filter Tabs */}
      {Array.isArray(enrolledCourses) && enrolledCourses.length > 0 && !error && (
        <div className="flex gap-2 border-b border-richblack-800 pb-3">
          <button
            type="button"
            onClick={() => setFilterTab("all")}
            className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-all ${
              filterTab === "all"
                ? "bg-yellow-50 text-richblack-900 shadow-sm"
                : "text-richblack-300 hover:bg-richblack-800 hover:text-white"
            }`}
          >
            All Courses ({enrolledCourses.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterTab("in-progress")}
            className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-all ${
              filterTab === "in-progress"
                ? "bg-yellow-50 text-richblack-900 shadow-sm"
                : "text-richblack-300 hover:bg-richblack-800 hover:text-white"
            }`}
          >
            In Progress
          </button>
          <button
            type="button"
            onClick={() => setFilterTab("completed")}
            className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-all ${
              filterTab === "completed"
                ? "bg-yellow-50 text-richblack-900 shadow-sm"
                : "text-richblack-300 hover:bg-richblack-800 hover:text-white"
            }`}
          >
            Completed
          </button>
        </div>
      )}

      {/* Content State */}
      {!enrolledCourses ? (
        <div className="grid min-h-[300px] place-items-center">
          <div className="spinner" />
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-pink-700/50 bg-pink-900/10 p-8 text-center text-pink-200">
          <p className="text-base font-semibold">
            Unable to load your enrolled courses at this moment.
          </p>
          <p className="mt-1 text-xs text-pink-300">
            Please verify your connection and try refreshing the page.
          </p>
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-dashed border-richblack-700 bg-richblack-800/40 p-8 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-richblack-700 text-yellow-50">
            <BookOpen className="h-8 w-8" />
          </div>
          <h2 className="mb-2 text-xl font-bold text-richblack-5">
            {filterTab === "all"
              ? "You haven't enrolled in any courses yet"
              : `No courses currently ${filterTab}`}
          </h2>
          <p className="mb-6 max-w-sm text-sm text-richblack-300 leading-relaxed">
            Explore our curated catalog of software engineering tracks to get started on your learning journey.
          </p>
          <button
            type="button"
            onClick={() => navigate("/catalog/web-development")}
            className="rounded-lg bg-yellow-50 px-6 py-2.5 text-sm font-semibold text-richblack-900 transition-all hover:bg-yellow-100 shadow-[0_0_12px_rgba(255,214,10,0.25)]"
          >
            Browse Catalog
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course, i) => {
            const progress = Number(course.progressPercentage) || 0
            const isCompleted = progress >= 100

            return (
              <div
                key={course._id || course.id || i}
                onClick={() => openCourse(course)}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-richblack-700 bg-richblack-800/90 transition-all duration-300 hover:-translate-y-1 hover:border-yellow-50/50 hover:shadow-xl hover:shadow-yellow-50/5 cursor-pointer backdrop-blur-sm"
              >
                {/* Course Thumbnail & Play Overlay */}
                <div className="relative aspect-video w-full overflow-hidden bg-richblack-900">
                  <img
                    src={course.thumbnail}
                    alt={course.courseName || "Course thumbnail"}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100 backdrop-blur-[2px]">
                    <span className="flex items-center gap-2 rounded-full bg-yellow-50 px-4 py-2 text-xs font-bold text-richblack-900 shadow-lg">
                      <PlayCircle className="h-4 w-4" /> Resume Lecture
                    </span>
                  </div>

                  {isCompleted && (
                    <span className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-caribbeangreen-200/90 px-2.5 py-0.5 text-[11px] font-bold text-richblack-900 shadow">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Completed
                    </span>
                  )}
                </div>

                {/* Body Details */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="line-clamp-2 text-base font-bold text-richblack-5 group-hover:text-yellow-50 transition-colors">
                      {course.courseName}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs text-richblack-300">
                      {course.courseDescription}
                    </p>
                  </div>

                  {/* Progress & Duration Footer */}
                  <div className="mt-5 space-y-3 border-t border-richblack-700/60 pt-4">
                    <div className="flex items-center justify-between text-xs font-medium text-richblack-300">
                      <span className="flex items-center gap-1.5">
                        <Clock3 className="h-3.5 w-3.5 text-richblack-400" />
                        {course?.totalDuration || "Self-paced"}
                      </span>
                      <span className="font-bold text-yellow-50">{progress}%</span>
                    </div>

                    <ProgressBar
                      completed={progress}
                      height="6px"
                      isLabelVisible={false}
                      bgColor={isCompleted ? "#06D6A0" : "#FFD60A"}
                      baseBgColor="#2C333F"
                      borderRadius="999px"
                      transitionDuration="0.6s"
                      transitionTimingFunction="ease-in-out"
                    />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default EnrolledCourses
