import React, { useEffect } from "react"
import { useDispatch } from "react-redux"
import { FiZap, FiCheck } from "react-icons/fi"
import { resetCourseState } from "../../../../slices/courseSlice"
import RenderSteps from "./RenderSteps"

export default function AddCourse() {
  const dispatch = useDispatch()

  // Ensure Add Course always starts fresh and never syncs with Edit Course
  useEffect(() => {
    dispatch(resetCourseState())

    return () => {
      dispatch(resetCourseState())
    }
  }, [dispatch])

  return (
    <div className="flex w-full items-start gap-x-8 text-white">
      <div className="flex flex-1 flex-col">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-richblack-400">
            Curriculum Authoring
          </p>
          <h1 className="mt-1 text-3xl font-semibold text-richblack-5">
            Add New Course
          </h1>
        </div>

        <div className="flex-1">
          <RenderSteps />
        </div>
      </div>

      {/* Course Upload Guidelines Card */}
      <div className="sticky top-20 hidden max-w-[380px] flex-1 rounded-2xl border border-richblack-700 bg-richblack-800/90 p-6 backdrop-blur-md shadow-xl xl:block">
        <div className="mb-6 flex items-center gap-2 text-yellow-50">
          <FiZap className="text-lg" />
          <p className="text-base font-semibold text-richblack-5">
            Course Creation Guidelines
          </p>
        </div>

        <ul className="space-y-3.5 text-xs leading-relaxed text-richblack-300">
          <li className="flex items-start gap-2.5">
            <FiCheck className="mt-0.5 shrink-0 text-caribbeangreen-200" />
            <span>Set the Course Price option or keep it free for promotional reach.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <FiCheck className="mt-0.5 shrink-0 text-caribbeangreen-200" />
            <span>Standard recommended aspect ratio for course thumbnails is 16:9 (1024x576).</span>
          </li>
          <li className="flex items-start gap-2.5">
            <FiCheck className="mt-0.5 shrink-0 text-caribbeangreen-200" />
            <span>Video section controls the primary promotional video trailer.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <FiCheck className="mt-0.5 shrink-0 text-caribbeangreen-200" />
            <span>Course Builder allows you to organize modules, sections, and video lectures.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <FiCheck className="mt-0.5 shrink-0 text-caribbeangreen-200" />
            <span>Add detailed learning outcomes so students understand the value proposition.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <FiCheck className="mt-0.5 shrink-0 text-caribbeangreen-200" />
            <span>Publish updates anytime to push notifications to all enrolled learners.</span>
          </li>
        </ul>
      </div>
    </div>
  )
}
