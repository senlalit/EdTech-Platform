
import React, { useEffect, useRef, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate, useParams, useLocation } from "react-router-dom"

import "video-react/dist/video-react.css"
import { BigPlayButton, Player } from "video-react"
import toast from "react-hot-toast"

import { markLectureAsComplete } from "../../../services/operations/courseDetailsAPI"
import { updateCompletedLectures } from "../../../slices/viewCourseSlice"
import IconBtn from "../../common/IconBtn"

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
    <div className="flex flex-col gap-5 text-white">
      {!videoData ? (
        <img
          src={previewSource}
          alt="Course preview"
          className="h-full w-full rounded-md object-cover"
        />
      ) : (
        <Player
          ref={playerRef}
          aspectRatio="16:9"
          playsInline
          onEnded={() => setVideoEnded(true)}
          src={videoData.videoUrl}
        >
          <BigPlayButton position="center" />

          {videoEnded && (
            <div
              style={{
                backgroundImage:
                  "linear-gradient(to top, rgb(0,0,0), rgba(0,0,0,0.7), rgba(0,0,0,0.1))",
              }}
              className="absolute inset-0 z-[100] grid h-full place-content-center font-inter"
            >
              {!isCompleted && (
                <IconBtn
                  disabled={loading}
                  onclick={handleLectureCompletion}
                  text={loading ? "Saving..." : "Mark As Completed"}
                  customClasses="mx-auto max-w-max px-4 text-xl"
                />
              )}

              <IconBtn
                disabled={loading}
                onclick={() => {
                  playerRef.current?.seek(0)
                  setVideoEnded(false)
                }}
                text="Rewatch"
                customClasses="mx-auto mt-2 max-w-max px-4 text-xl"
              />

              <div className="mt-10 flex min-w-[250px] justify-center gap-x-4 text-xl">
                {!isFirstVideo() && (
                  <button
                    disabled={loading}
                    onClick={goToPrevVideo}
                    className="blackButton"
                  >
                    Prev
                  </button>
                )}

                {!isLastVideo() && (
                  <button
                    disabled={loading}
                    onClick={goToNextVideo}
                    className="blackButton"
                  >
                    Next
                  </button>
                )}
              </div>
            </div>
          )}
        </Player>
      )}

      <h1 className="mt-4 text-3xl font-semibold">{videoData?.title}</h1>
      <p className="pb-6 pt-2">{videoData?.description}</p>
    </div>
  )
}

export default VideoDetails
