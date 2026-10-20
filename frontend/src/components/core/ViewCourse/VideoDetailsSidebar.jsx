import { useEffect, useState } from "react"
import { BsChevronDown } from "react-icons/bs"
import { IoIosArrowBack } from "react-icons/io"
import { useSelector } from "react-redux"
import { useLocation, useNavigate, useParams } from "react-router-dom"
import { toast } from "react-hot-toast"

import IconBtn from "../../common/IconBtn"
import { getUserCourseReview } from "../../../services/operations/courseDetailsAPI"

export default function VideoDetailsSidebar({ setReviewModal }) {
  const [activeStatus, setActiveStatus] = useState("")
  const [videoBarActive, setVideoBarActive] = useState("")
  const [hasReviewed, setHasReviewed] = useState(false)
  const [checkingReview, setCheckingReview] = useState(true)

  const navigate = useNavigate()
  const location = useLocation()
  const { courseId, sectionId, subSectionId } = useParams()

  const { token } = useSelector((state) => state.auth)

  const {
    courseSectionData = [],
    courseEntireData,
    totalNoOfLectures = 0,
    completedLectures = [],
  } = useSelector((state) => state.viewCourse || {})

  const currentCourseId = courseId || courseEntireData?._id

  useEffect(() => {
    if (!currentCourseId || !token) {
      setCheckingReview(false)
      return
    }

    let active = true

    const checkExistingReview = async () => {
      setCheckingReview(true)

      try {
        const result = await getUserCourseReview(currentCourseId, token)

        if (!active) return

        // Update the status only when the API returns a valid result.
        if (typeof result?.hasReviewed === "boolean") {
          setHasReviewed(result.hasReviewed)
        } else {
          console.warn("Review status was not returned by the API:", result)
        }
      } catch (error) {
        console.error("CHECK EXISTING REVIEW ERROR:", error)
        // Preserve the previous status if the request fails.
      } finally {
        if (active) {
          setCheckingReview(false)
        }
      }
    }

    checkExistingReview()

    return () => {
      active = false
    }
  }, [currentCourseId, token])

  useEffect(() => {
    if (!Array.isArray(courseSectionData) || courseSectionData.length === 0) {
      return
    }

    const currentSection = courseSectionData.find(
      (section) => section._id === sectionId
    )

    if (currentSection) {
      setActiveStatus(currentSection._id)

      const currentLecture = (currentSection.subSection || []).find(
        (lecture) => lecture._id === subSectionId
      )

      setVideoBarActive(currentLecture?._id || "")
    } else {
      setActiveStatus("")
      setVideoBarActive("")
    }
  }, [courseSectionData, sectionId, subSectionId, location.pathname])

  const openLecture = (section, lecture) => {
    setActiveStatus(section._id)
    setVideoBarActive(lecture._id)

    navigate(
      `/view-course/${currentCourseId}/section/${section._id}/sub-section/${lecture._id}`
    )
  }

  const handleAddReview = () => {
    if (hasReviewed) {
      toast("You have already reviewed this course.")
      return
    }

    setReviewModal(true)
  }

  return (
    <aside className="flex h-[calc(100vh-3.5rem)] w-[320px] max-w-[350px] shrink-0 flex-col border-r border-richblack-700 bg-richblack-800 text-richblack-25">
      <div className="mx-5 flex flex-col gap-4 border-b border-richblack-600 py-5">
        <div className="flex w-full items-center justify-between">
          <button
            type="button"
            onClick={() => navigate("/dashboard/enrolled-courses")}
            className="flex h-[35px] w-[35px] items-center justify-center rounded-full bg-richblack-100 p-1 text-richblack-700 hover:scale-90"
            title="Back to enrolled courses"
          >
            <IoIosArrowBack size={30} />
          </button>

          {!checkingReview && !hasReviewed && (
            <IconBtn
              text="Add Review"
              customClasses="ml-auto"
              onclick={handleAddReview}
            />
          )}

          {hasReviewed && (
            <span className="ml-auto rounded-md bg-richblack-700 px-3 py-2 text-sm text-richblack-100">
              Review Submitted
            </span>
          )}
        </div>

        <div>
          <p className="font-bold">
            {courseEntireData?.courseName || "Course"}
          </p>

          <p className="text-sm font-semibold text-richblack-300">
            {completedLectures.length} / {totalNoOfLectures} lectures completed
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {courseSectionData.length === 0 ? (
          <p className="p-5 text-sm text-richblack-300">
            No course sections available.
          </p>
        ) : (
          courseSectionData.map((section) => {
            const isExpanded = activeStatus === section._id

            return (
              <div
                className="mt-2 text-sm text-richblack-5"
                key={section._id}
              >
                <button
                  type="button"
                  onClick={() =>
                    setActiveStatus(isExpanded ? "" : section._id)
                  }
                  className="flex w-full items-center justify-between bg-richblack-600 px-5 py-4 text-left hover:bg-richblack-500"
                >
                  <span className="w-[70%] font-semibold">
                    {section.sectionName}
                  </span>

                  <BsChevronDown
                    className={`transition-transform duration-300 ${
                      isExpanded ? "rotate-180" : "rotate-0"
                    }`}
                  />
                </button>

                {isExpanded && (
                  <div>
                    {(section.subSection || []).length === 0 ? (
                      <p className="px-5 py-3 text-richblack-300">
                        No lectures in this section.
                      </p>
                    ) : (
                      section.subSection.map((lecture) => {
                        const isActive = videoBarActive === lecture._id
                        const isCompleted = completedLectures.includes(
                          lecture._id
                        )

                        return (
                          <button
                            type="button"
                            key={lecture._id}
                            onClick={() => openLecture(section, lecture)}
                            className={`flex w-full items-center gap-3 px-5 py-3 text-left ${
                              isActive
                                ? "bg-yellow-200 font-semibold text-richblack-900"
                                : "text-richblack-25 hover:bg-richblack-900"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isCompleted}
                              readOnly
                              tabIndex={-1}
                              className="pointer-events-none"
                              aria-label={
                                isCompleted
                                  ? "Lecture completed"
                                  : "Lecture not completed"
                              }
                            />

                            <span>{lecture.title}</span>
                          </button>
                        )
                      })
                    )}
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>
    </aside>
  )
}