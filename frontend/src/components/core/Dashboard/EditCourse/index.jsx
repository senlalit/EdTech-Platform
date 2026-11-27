import React, { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useParams, useNavigate, Link } from "react-router-dom"
import {
  FiChevronRight,
  FiEdit3,
  FiZap,
  FiCheck,
  FiArrowLeft,
  FiPlayCircle,
} from "react-icons/fi"

import {
  getFullDetailsOfCourse,
  fetchCourseDetails,
} from "../../../../services/operations/courseDetailsAPI"
import { setCourse, setEditCourse, setStep, resetCourseState } from "../../../../slices/courseSlice"
import RenderSteps from "../AddCourse/RenderSteps"

export default function EditCourse() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { courseId } = useParams()
  const { course } = useSelector((state) => state.course)
  const { token } = useSelector((state) => state.auth)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let isMounted = true

    const loadCourseData = async () => {
      setLoading(true)
      let courseData = null

      if (token) {
        const result = await getFullDetailsOfCourse(courseId, token)
        if (result?.courseDetails) {
          courseData = result.courseDetails
        }
      }

      if (!courseData) {
        const publicDetails = await fetchCourseDetails(courseId)
        if (publicDetails?.data?.courseDetails) {
          courseData = publicDetails.data.courseDetails
        }
      }

      if (isMounted && courseData) {
        dispatch(setEditCourse(true))
        dispatch(setCourse(courseData))
        dispatch(setStep(1))
      }
      if (isMounted) setLoading(false)
    }

    loadCourseData()

    return () => {
      isMounted = false
      dispatch(resetCourseState())
    }
  }, [courseId, token, dispatch])

  if (loading) {
    return (
      <div className="grid min-h-[380px] place-items-center">
        <div className="spinner" />
      </div>
    )
  }

  const hasVideos = (course?.courseContent || []).some((sec) =>
    (sec?.subSection || []).some((sub) => Boolean(sub?.videoUrl))
  )

  return (
    <div className="flex w-full flex-col gap-8 text-white">
      {/* Breadcrumbs relative to Navbar */}
      <nav className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-richblack-400">
        <Link to="/" className="hover:text-yellow-50 transition-colors">
          Home
        </Link>
        <FiChevronRight className="text-[10px]" />
        <Link to="/dashboard/my-courses" className="hover:text-yellow-50 transition-colors">
          My Courses
        </Link>
        <FiChevronRight className="text-[10px]" />
        <span className="text-yellow-50">Edit Course</span>
      </nav>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-richblack-800 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-yellow-50/20 bg-yellow-50/10 px-3 py-0.5 text-xs font-bold text-yellow-50">
              <FiEdit3 className="text-xs" /> Course Modification
            </span>
            {course?.status && (
              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                course.status === "Published"
                  ? "bg-caribbeangreen-200/10 text-caribbeangreen-100 border border-caribbeangreen-200/30"
                  : "bg-pink-900/20 text-pink-200 border border-pink-500/30"
              }`}>
                {course.status}
              </span>
            )}
          </div>
          <h1 className="mt-2 text-3xl font-extrabold text-richblack-5 tracking-tight">
            {course?.courseName || "Edit Course"}
          </h1>
          <p className="mt-1 text-xs text-richblack-400">
            Modify course metadata, curriculum modules, lectures, and marketplace visibility.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            dispatch(resetCourseState())
            navigate("/dashboard/my-courses")
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-richblack-700 bg-richblack-800/80 px-4 py-2 text-xs font-semibold text-richblack-300 transition-colors hover:bg-richblack-700 hover:text-white"
        >
          <FiArrowLeft /> Back to My Courses
        </button>
      </div>

      {/* Video Indicator Banner */}
      {hasVideos && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-caribbeangreen-200/40 bg-caribbeangreen-200/10 px-5 py-3 text-xs text-caribbeangreen-100 backdrop-blur-sm">
          <span className="flex items-center gap-2 font-semibold">
            <FiPlayCircle className="text-base text-caribbeangreen-100" />
            <span>This course has video lectures configured in Step 2 (Course Builder).</span>
          </span>
          <button
            type="button"
            onClick={() => dispatch(setStep(2))}
            className="font-bold underline hover:text-white transition-colors"
          >
            Jump to Course Builder &rarr;
          </button>
        </div>
      )}

      {/* Main Two-Column Workflow Area */}
      <div className="flex w-full items-start gap-x-8">
        <div className="flex flex-1 flex-col">
          {course ? (
            <RenderSteps />
          ) : (
            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-richblack-800 bg-richblack-800/40 p-8 text-center">
              <p className="text-lg font-bold text-richblack-100">Course not found</p>
              <p className="mt-1 text-xs text-richblack-400">
                The requested course could not be loaded or you do not have permission to edit it.
              </p>
              <button
                type="button"
                onClick={() => navigate("/dashboard/my-courses")}
                className="mt-4 rounded-xl bg-yellow-50 px-5 py-2 text-xs font-bold text-richblack-900 shadow hover:bg-yellow-100"
              >
                Return to Courses
              </button>
            </div>
          )}
        </div>

        {/* Guidelines Sticky Panel */}
        <div className="sticky top-20 hidden max-w-[360px] flex-1 rounded-2xl border border-richblack-800 bg-richblack-800/60 p-6 backdrop-blur-md shadow-xl xl:block">
          <div className="mb-5 flex items-center gap-2 text-yellow-50">
            <FiZap className="text-base" />
            <p className="text-sm font-bold text-richblack-5">Course Editing Tips</p>
          </div>

          <ul className="space-y-3.5 text-xs leading-relaxed text-richblack-300">
            <li className="flex items-start gap-2.5">
              <FiCheck className="mt-0.5 shrink-0 text-caribbeangreen-100" />
              <span>Updating title or description immediately syncs with enrolled students.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <FiCheck className="mt-0.5 shrink-0 text-caribbeangreen-100" />
              <span>You don&apos;t need to re-upload the thumbnail if you only changed text fields.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <FiCheck className="mt-0.5 shrink-0 text-caribbeangreen-100" />
              <span>Step 2 allows reordering, editing, or adding new sections and video lectures.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <FiCheck className="mt-0.5 shrink-0 text-caribbeangreen-100" />
              <span>Step 3 allows switching between Draft (private) and Published (live catalog).</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}
