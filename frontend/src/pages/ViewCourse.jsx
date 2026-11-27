
import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Outlet, useParams } from "react-router-dom"
import { toast } from "react-hot-toast"

import CourseReviewModal from "../components/core/ViewCourse/CourseReviewModal"
import VideoDetailsSidebar from "../components/core/ViewCourse/VideoDetailsSidebar"
import { getFullDetailsOfCourse } from "../services/operations/courseDetailsAPI"
import {
  setCompletedLectures,
  setCourseSectionData,
  setEntireCourseData,
  setTotalNoOfLectures,
} from "../slices/viewCourseSlice"

export default function ViewCourse() {
  const { courseId } = useParams()
  const { token } = useSelector((state) => state.auth)
  const dispatch = useDispatch()

  const [reviewModal, setReviewModal] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")

  useEffect(() => {
    let active = true

    const fetchCourse = async () => {
      setLoading(true)
      setLoadError("")

      try {
        if (!courseId || !token) {
          throw new Error("Please log in to access this course.")
        }

        const data = await getFullDetailsOfCourse(courseId, token)

        if (!active) return

        if (!data?.courseDetails) {
          throw new Error(
            data?.message || "Course details could not be loaded."
          )
        }

        const courseDetails = data.courseDetails
        const sections = courseDetails.courseContent || []

        dispatch(setCourseSectionData(sections))
        dispatch(setEntireCourseData(courseDetails))
        dispatch(setCompletedLectures(data.completedVideos || []))

        const totalLectures = sections.reduce(
          (total, section) =>
            total + (section.subSection?.length || 0),
          0
        )

        dispatch(setTotalNoOfLectures(totalLectures))
      } catch (error) {
        console.error("VIEW COURSE LOAD ERROR:", error)

        if (active) {
          setLoadError(error.message || "Unable to load this course.")
          toast.error(error.message || "Unable to load this course.")
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    fetchCourse()

    return () => {
      active = false
    }
  }, [courseId, token, dispatch])

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-richblack-900 text-white">
        Loading course...
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 bg-richblack-900 px-6 text-center text-white">
        <h2 className="text-2xl font-semibold">Unable to open course</h2>
        <p className="text-richblack-300">{loadError}</p>
        <button
          onClick={() => window.location.reload()}
          className="rounded-lg bg-yellow-50 px-5 py-3 font-semibold text-richblack-900"
        >
          Try Again
        </button>
      </div>
    )
  }

  return (
    <>
      <div className="relative flex min-h-[calc(100vh-4rem)] pt-16 bg-richblack-900">
        <VideoDetailsSidebar setReviewModal={setReviewModal} />

        <div className="h-[calc(100vh-4rem)] flex-1 overflow-auto">
          <div className="mx-6">
            <Outlet />
          </div>
        </div>
      </div>

      {reviewModal && (
        <CourseReviewModal setReviewModal={setReviewModal} />
      )}
    </>
  )
}
