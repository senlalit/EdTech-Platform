import { useEffect, useState } from "react"
import { BsChevronDown, BsCheckCircleFill, BsPlayCircleFill } from "react-icons/bs"
import { IoIosArrowBack } from "react-icons/io"
import { FiCheck } from "react-icons/fi"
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

        if (typeof result?.hasReviewed === "boolean") {
          setHasReviewed(result.hasReviewed)
        }
      } catch (error) {
        console.error("CHECK EXISTING REVIEW ERROR:", error)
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

  const completionPercent =
    totalNoOfLectures > 0
      ? Math.round((completedLectures.length / totalNoOfLectures) * 100)
      : 0

  return (
    <aside className="flex h-[calc(100vh-3.5rem)] w-[340px] max-w-[380px] shrink-0 flex-col border-r border-richblack-800 bg-richblack-900 text-richblack-25">
      {/* Top Header Card */}
      <div className="flex flex-col gap-4 border-b border-richblack-800 bg-richblack-900/90 p-5 backdrop-blur-md">
        <div className="flex w-full items-center justify-between">
          <button
            type="button"
            onClick={() => navigate("/dashboard/enrolled-courses")}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-richblack-700 bg-richblack-800 text-richblack-200 transition-all hover:border-yellow-50 hover:text-yellow-50"
            title="Back to enrolled courses"
          >
            <IoIosArrowBack size={20} />
          </button>

          {!checkingReview && !hasReviewed && (
            <IconBtn
              text="Add Review"
              customClasses="ml-auto !py-1.5 !px-3 text-xs"
              onclick={handleAddReview}
            />
          )}

          {hasReviewed && (
            <span className="ml-auto inline-flex items-center gap-1 rounded-full border border-caribbeangreen-200/30 bg-caribbeangreen-200/10 px-3 py-1 text-xs font-semibold text-caribbeangreen-100">
              <FiCheck className="text-xs" /> Reviewed
            </span>
          )}
        </div>

        {/* Title & Progress */}
        <div className="space-y-2">
          <h2 className="line-clamp-2 text-base font-bold text-richblack-5">
            {courseEntireData?.courseName || "Course Classroom"}
          </h2>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-richblack-400">Course Progress</span>
              <span className="text-yellow-50">{completionPercent}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-richblack-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-yellow-50 to-caribbeangreen-100 transition-all duration-500"
                style={{ width: `${completionPercent}%` }}
              />
            </div>
            <p className="text-[11px] text-richblack-400 text-right">
              {completedLectures.length} of {totalNoOfLectures} lectures completed
            </p>
          </div>
        </div>
      </div>

      {/* Curriculum Accordion List */}
      <div className="flex-1 overflow-y-auto divide-y divide-richblack-800/60 p-2">
        {courseSectionData.length === 0 ? (
          <p className="p-5 text-sm text-richblack-400">
            No course sections available.
          </p>
        ) : (
          courseSectionData.map((section, index) => {
            const isExpanded = activeStatus === section._id
            const sectionLectures = section.subSection || []
            const completedCount = sectionLectures.filter((lec) =>
              completedLectures.includes(lec._id)
            ).length

            return (
              <div className="py-1" key={section._id}>
                {/* Section Header Button */}
                <button
                  type="button"
                  onClick={() =>
                    setActiveStatus(isExpanded ? "" : section._id)
                  }
                  className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-left transition-all ${
                    isExpanded
                      ? "bg-richblack-800/80 text-yellow-50 shadow-sm"
                      : "text-richblack-100 hover:bg-richblack-800/40"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-richblack-700 bg-richblack-900 text-[10px] font-bold text-richblack-300">
                      {index + 1}
                    </span>
                    <span className="truncate text-xs font-bold">
                      {section.sectionName}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] text-richblack-400 font-medium">
                      {completedCount}/{sectionLectures.length}
                    </span>
                    <BsChevronDown
                      className={`text-xs transition-transform duration-200 ${
                        isExpanded ? "rotate-180 text-yellow-50" : "text-richblack-400"
                      }`}
                    />
                  </div>
                </button>

                {/* Section Sub-sections */}
                {isExpanded && (
                  <div className="mt-1 space-y-1 pl-3 pr-1">
                    {sectionLectures.length === 0 ? (
                      <p className="px-4 py-2 text-xs text-richblack-500">
                        No lectures in this module.
                      </p>
                    ) : (
                      sectionLectures.map((lecture) => {
                        const isActive = videoBarActive === lecture._id
                        const isDone = completedLectures.includes(lecture._id)

                        return (
                          <button
                            type="button"
                            key={lecture._id}
                            onClick={() => openLecture(section, lecture)}
                            className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-xs transition-all ${
                              isActive
                                ? "border-l-2 border-yellow-50 bg-yellow-50/10 font-bold text-yellow-50 shadow-sm"
                                : "text-richblack-300 hover:bg-richblack-800/50 hover:text-white"
                            }`}
                          >
                            <div className="flex items-center gap-2.5 truncate pr-2">
                              {isDone ? (
                                <BsCheckCircleFill className="shrink-0 text-caribbeangreen-100 text-sm" />
                              ) : isActive ? (
                                <BsPlayCircleFill className="shrink-0 text-yellow-50 text-sm animate-pulse" />
                              ) : (
                                <div className="h-2 w-2 shrink-0 rounded-full bg-richblack-700" />
                              )}
                              <span className="truncate">{lecture.title}</span>
                            </div>

                            {lecture.timeDuration && (
                              <span className="shrink-0 text-[10px] text-richblack-500 font-mono">
                                {lecture.timeDuration}
                              </span>
                            )}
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
