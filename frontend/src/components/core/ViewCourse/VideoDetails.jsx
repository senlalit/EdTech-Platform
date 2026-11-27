import React, { useEffect, useRef, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate, useParams, useLocation } from "react-router-dom"
import {
  FiCheckCircle,
  FiRotateCcw,
  FiChevronLeft,
  FiChevronRight,
  FiInfo,
} from "react-icons/fi"

import "video-react/dist/video-react.css"
import { BigPlayButton, Player } from "video-react"
import toast from "react-hot-toast"

import { markLectureAsComplete } from "../../../services/operations/courseDetailsAPI"
import { updateCompletedLectures } from "../../../slices/viewCourseSlice"
import { getYouTubeEmbedUrl, isYouTubeUrl } from "../../../utils/youtubeHelper"

const VideoDetails = () => {
  const { courseId, sectionId, subSectionId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const playerRef = useRef(null)
  const dispatch = useDispatch()

  const { token } = useSelector((state) => state.auth)
  const {
    courseSectionData = [],
    courseEntireData,
    completedLectures = [],
  } = useSelector((state) => state.viewCourse)

  const [videoData, setVideoData] = useState(null)
  const [previewSource, setPreviewSource] = useState("")
  const [videoEnded, setVideoEnded] = useState(false)
  const [loading, setLoading] = useState(false)

  const isCompleted = completedLectures.some(
    (id) => String(id) === String(subSectionId)
  )

  useEffect(() => {
    if (!courseSectionData.length) return

    const section = courseSectionData.find(
      (item) => String(item._id) === String(sectionId)
    )

    const lecture = section?.subSection?.find(
      (item) => String(item._id) === String(subSectionId)
    )

    setVideoData(lecture || null)
    setPreviewSource(courseEntireData?.thumbnail || "")
    setVideoEnded(false)
  }, [
    courseSectionData,
    courseEntireData,
    sectionId,
    subSectionId,
    location.pathname,
  ])

  const getCurrentPosition = () => {
    const sectionIndex = courseSectionData.findIndex(
      (item) => String(item._id) === String(sectionId)
    )

    if (sectionIndex < 0) return null

    const section = courseSectionData[sectionIndex]
    const lectureIndex = section.subSection.findIndex(
      (item) => String(item._id) === String(subSectionId)
    )

    if (lectureIndex < 0) return null

    return { sectionIndex, lectureIndex }
  }

  const isFirstVideo = () => {
    const position = getCurrentPosition()
    return position?.sectionIndex === 0 && position?.lectureIndex === 0
  }

  const isLastVideo = () => {
    const position = getCurrentPosition()
    if (!position) return true

    const { sectionIndex, lectureIndex } = position
    const section = courseSectionData[sectionIndex]

    return (
      sectionIndex === courseSectionData.length - 1 &&
      lectureIndex === section.subSection.length - 1
    )
  }

  const goToNextVideo = () => {
    const position = getCurrentPosition()
    if (!position) return

    const { sectionIndex, lectureIndex } = position
    const section = courseSectionData[sectionIndex]

    if (lectureIndex < section.subSection.length - 1) {
      const nextLecture = section.subSection[lectureIndex + 1]

      navigate(
        `/view-course/${courseId}/section/${sectionId}/sub-section/${nextLecture._id}`
      )
      return
    }

    const nextSection = courseSectionData[sectionIndex + 1]
    if (nextSection?.subSection?.length) {
      navigate(
        `/view-course/${courseId}/section/${nextSection._id}/sub-section/${nextSection.subSection[0]._id}`
      )
    }
  }

  const goToPrevVideo = () => {
    const position = getCurrentPosition()
    if (!position) return

    const { sectionIndex, lectureIndex } = position

    if (lectureIndex > 0) {
      const previousLecture =
        courseSectionData[sectionIndex].subSection[lectureIndex - 1]

      navigate(
        `/view-course/${courseId}/section/${sectionId}/sub-section/${previousLecture._id}`
      )
      return
    }

    const previousSection = courseSectionData[sectionIndex - 1]
    const previousLectures = previousSection?.subSection || []

    if (previousLectures.length) {
      const previousLecture = previousLectures[previousLectures.length - 1]

      navigate(
        `/view-course/${courseId}/section/${previousSection._id}/sub-section/${previousLecture._id}`
      )
    }
  }

  const handleLectureCompletion = async () => {
    if (loading || isCompleted) return

    if (!token) {
      toast.error("Please log in again.")
      return
    }

    setLoading(true)

    try {
      const response = await markLectureAsComplete(
        { courseId, subsectionId: subSectionId },
        token
      )

      if (response) {
        dispatch(updateCompletedLectures(subSectionId))
        toast.success("Lecture marked as completed!")
      } else {
        toast.error("Could not mark lecture as completed. Please try again.")
      }
    } catch (error) {
      console.error("MARK LECTURE COMPLETE ERROR:", error)
      toast.error(
        error?.response?.data?.message ||
          "Failed to mark lecture as completed."
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-5xl py-6 space-y-6 text-richblack-25">
      {/* Video Container Frame */}
      <div className="relative overflow-hidden rounded-2xl border border-richblack-800 bg-richblack-950 shadow-2xl">
        {!videoData ? (
          <img
            src={previewSource}
            alt="Course preview"
            className="aspect-video w-full object-cover"
          />
        ) : isYouTubeUrl(videoData?.videoUrl) ? (
          <div className="relative aspect-video w-full bg-black">
            <iframe
              src={getYouTubeEmbedUrl(videoData.videoUrl)}
              title={videoData.title || "Course Video"}
              className="h-full w-full border-0 rounded-2xl"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        ) : (
          <div className="relative aspect-video w-full bg-black">
            <Player
              ref={playerRef}
              aspectRatio="16:9"
              playsInline
              onEnded={() => setVideoEnded(true)}
              src={videoData.videoUrl}
            >
              <BigPlayButton position="center" />

              {videoEnded && (
                <div className="absolute inset-0 z-[100] flex flex-col items-center justify-center bg-richblack-900/90 p-6 backdrop-blur-md">
                  <div className="space-y-4 text-center">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-yellow-50/10 text-yellow-50 text-2xl">
                      <FiCheckCircle />
                    </span>
                    <h3 className="text-xl font-extrabold text-richblack-5">
                      Lecture Completed!
                    </h3>

                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      {!isCompleted && (
                        <button
                          disabled={loading}
                          onClick={handleLectureCompletion}
                          className="flex items-center gap-2 rounded-xl bg-yellow-50 px-5 py-2.5 text-xs font-bold text-richblack-900 shadow-lg shadow-yellow-50/20 hover:scale-95 transition-all"
                        >
                          <FiCheckCircle />
                          {loading ? "Saving..." : "Mark as Completed"}
                        </button>
                      )}

                      <button
                        onClick={() => {
                          playerRef.current?.seek(0)
                          setVideoEnded(false)
                        }}
                        className="flex items-center gap-2 rounded-xl border border-richblack-700 bg-richblack-800 px-5 py-2.5 text-xs font-semibold text-richblack-100 hover:bg-richblack-700 transition-all"
                      >
                        <FiRotateCcw /> Rewatch
                      </button>
                    </div>

                    <div className="flex items-center justify-center gap-3 pt-4">
                      {!isFirstVideo() && (
                        <button
                          disabled={loading}
                          onClick={goToPrevVideo}
                          className="flex items-center gap-1.5 rounded-lg border border-richblack-800 bg-richblack-800/80 px-4 py-2 text-xs font-semibold text-richblack-300 hover:text-white"
                        >
                          <FiChevronLeft /> Previous Lecture
                        </button>
                      )}

                      {!isLastVideo() && (
                        <button
                          disabled={loading}
                          onClick={goToNextVideo}
                          className="flex items-center gap-1.5 rounded-lg bg-yellow-50 px-4 py-2 text-xs font-bold text-richblack-900 shadow-md hover:bg-yellow-100"
                        >
                          Next Lecture <FiChevronRight />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </Player>
          </div>
        )}
      </div>

      {/* Control Bar & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border border-richblack-800 bg-richblack-800/50 p-6 backdrop-blur-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-yellow-50/10 px-2.5 py-0.5 text-[11px] font-bold text-yellow-50 border border-yellow-50/20">
              Active Lecture
            </span>
            {isCompleted && (
              <span className="rounded-full bg-caribbeangreen-200/10 px-2.5 py-0.5 text-[11px] font-bold text-caribbeangreen-100 border border-caribbeangreen-200/20 flex items-center gap-1">
                <FiCheckCircle className="text-xs" /> Completed
              </span>
            )}
          </div>
          <h1 className="text-2xl font-bold text-richblack-5">
            {videoData?.title || "Classroom Player"}
          </h1>
        </div>

        {/* Next / Prev Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {!isFirstVideo() && (
            <button
              onClick={goToPrevVideo}
              className="flex items-center gap-1 rounded-xl border border-richblack-700 bg-richblack-800 px-4 py-2 text-xs font-semibold text-richblack-200 hover:bg-richblack-700 transition-colors"
            >
              <FiChevronLeft /> Prev
            </button>
          )}

          {!isCompleted && (
            <button
              disabled={loading}
              onClick={handleLectureCompletion}
              className="flex items-center gap-1.5 rounded-xl bg-yellow-50 px-4 py-2 text-xs font-bold text-richblack-900 shadow-md shadow-yellow-50/20 hover:scale-95 transition-all"
            >
              <FiCheckCircle /> Mark Complete
            </button>
          )}

          {!isLastVideo() && (
            <button
              onClick={goToNextVideo}
              className="flex items-center gap-1 rounded-xl border border-richblack-700 bg-richblack-800 px-4 py-2 text-xs font-semibold text-richblack-200 hover:bg-richblack-700 transition-colors"
            >
              Next <FiChevronRight />
            </button>
          )}
        </div>
      </div>

      {/* Description & Notes Tab */}
      <div className="rounded-2xl border border-richblack-800 bg-richblack-800/30 p-6 backdrop-blur-sm space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-richblack-100 border-b border-richblack-800 pb-3">
          <FiInfo className="text-yellow-50" />
          <span>About this Lecture</span>
        </div>
        <p className="text-sm leading-relaxed text-richblack-300 whitespace-pre-line">
          {videoData?.description || "No lecture notes or descriptions provided for this unit."}
        </p>
      </div>
    </div>
  )
}

export default VideoDetails
