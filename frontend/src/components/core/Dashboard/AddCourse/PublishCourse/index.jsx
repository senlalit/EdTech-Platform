import React, { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import {
  FiGlobe,
  FiLock,
  FiArrowLeft,
  FiCheckCircle,
  FiSave,
  FiEyeOff,
  FiInfo,
} from "react-icons/fi"

import { editCourseDetails } from "../../../../../services/operations/courseDetailsAPI"
import { resetCourseState, setStep } from "../../../../../slices/courseSlice"
import { COURSE_STATUS } from "../../../../../utils/constants"

export default function PublishCourse() {
  const { register, handleSubmit, setValue, watch } = useForm({
    defaultValues: {
      status: COURSE_STATUS.DRAFT,
    },
  })

  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { token } = useSelector((state) => state.auth)
  const { course, editCourse } = useSelector((state) => state.course)
  const [loading, setLoading] = useState(false)

  const isAlreadyPublished = course?.status === COURSE_STATUS.PUBLISHED
  const selectedStatus = watch("status")

  useEffect(() => {
    if (course?.status) {
      setValue("status", course.status)
    } else {
      setValue("status", COURSE_STATUS.PUBLISHED)
    }
  }, [course, setValue])

  const goBack = () => {
    dispatch(setStep(2))
  }

  const goToCourses = () => {
    dispatch(resetCourseState())
    navigate("/dashboard/my-courses")
  }

  const executeStatusUpdate = async (targetStatus) => {
    // If status hasn't changed and course already has it, just exit
    if (course?.status === targetStatus) {
      goToCourses()
      return
    }

    const formData = new FormData()
    formData.append("courseId", course._id)
    formData.append("status", targetStatus)

    setLoading(true)
    const result = await editCourseDetails(formData, token)
    if (result) {
      goToCourses()
    }
    setLoading(false)
  }

  const onSubmit = (data) => {
    executeStatusUpdate(data.status || COURSE_STATUS.PUBLISHED)
  }

  return (
    <div className="space-y-6">
      {/* Title & Status Summary */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-richblack-700/80 pb-4">
        <div>
          <h2 className="text-xl font-bold text-richblack-5">
            Publishing & Visibility Settings
          </h2>
          <p className="text-xs text-richblack-400 mt-0.5">
            Decide whether this course is immediately live on the marketplace or stored as a draft.
          </p>
        </div>

        {/* Current State Pill */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-richblack-400 font-medium">Current Status:</span>
          {isAlreadyPublished ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-caribbeangreen-200/40 bg-caribbeangreen-200/10 px-3 py-1 text-xs font-bold text-caribbeangreen-100">
              <span className="h-2 w-2 rounded-full bg-caribbeangreen-200 animate-pulse" />
              Published (Live)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-yellow-50/40 bg-yellow-50/10 px-3 py-1 text-xs font-bold text-yellow-50">
              <span className="h-2 w-2 rounded-full bg-yellow-50" />
              Draft (Private)
            </span>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Status Option Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Published Option Card */}
          <label
            htmlFor="status-published"
            className={`relative flex flex-col justify-between rounded-xl border p-5 cursor-pointer transition-all duration-200 ${
              selectedStatus === COURSE_STATUS.PUBLISHED
                ? "border-yellow-50 bg-yellow-900/15 shadow-[0_0_15px_rgba(255,214,10,0.15)] ring-1 ring-yellow-50/50"
                : "border-richblack-700 bg-richblack-900/50 hover:border-richblack-600"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`grid h-10 w-10 place-items-center rounded-lg border text-lg ${
                    selectedStatus === COURSE_STATUS.PUBLISHED
                      ? "border-yellow-50/40 bg-yellow-50/20 text-yellow-50"
                      : "border-richblack-700 bg-richblack-800 text-richblack-400"
                  }`}
                >
                  <FiGlobe />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-richblack-5">
                    Published (Public)
                  </h3>
                  <span className="text-[11px] font-semibold text-caribbeangreen-200">
                    Live on Catalog
                  </span>
                </div>
              </div>

              <input
                type="radio"
                id="status-published"
                value={COURSE_STATUS.PUBLISHED}
                {...register("status")}
                className="mt-1 h-4 w-4 text-yellow-50 accent-yellow-50 cursor-pointer"
              />
            </div>

            <p className="mt-4 text-xs text-richblack-300 leading-relaxed">
              Students can discover this course on the catalog, purchase or enroll, and stream lectures immediately.
            </p>
          </label>

          {/* Draft Option Card */}
          <label
            htmlFor="status-draft"
            className={`relative flex flex-col justify-between rounded-xl border p-5 cursor-pointer transition-all duration-200 ${
              selectedStatus === COURSE_STATUS.DRAFT
                ? "border-yellow-50 bg-yellow-900/15 shadow-[0_0_15px_rgba(255,214,10,0.15)] ring-1 ring-yellow-50/50"
                : "border-richblack-700 bg-richblack-900/50 hover:border-richblack-600"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`grid h-10 w-10 place-items-center rounded-lg border text-lg ${
                    selectedStatus === COURSE_STATUS.DRAFT
                      ? "border-yellow-50/40 bg-yellow-50/20 text-yellow-50"
                      : "border-richblack-700 bg-richblack-800 text-richblack-400"
                  }`}
                >
                  <FiLock />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-richblack-5">
                    Draft (Private)
                  </h3>
                  <span className="text-[11px] font-semibold text-yellow-100">
                    Hidden from Students
                  </span>
                </div>
              </div>

              <input
                type="radio"
                id="status-draft"
                value={COURSE_STATUS.DRAFT}
                {...register("status")}
                className="mt-1 h-4 w-4 text-yellow-50 accent-yellow-50 cursor-pointer"
              />
            </div>

            <p className="mt-4 text-xs text-richblack-300 leading-relaxed">
              Course will be hidden from public browsing. Only you can access, review, and modify content until you decide to publish.
            </p>
          </label>
        </div>

        {/* Informational Notice */}
        <div className="flex items-center gap-3 rounded-lg border border-richblack-700 bg-richblack-800/60 px-4 py-3 text-xs text-richblack-300">
          <FiInfo className="shrink-0 text-yellow-50 text-base" />
          <span>
            {editCourse
              ? isAlreadyPublished
                ? "This course is currently live. You can unpublish it to Draft to temporarily take it off the catalog, or save your updates while keeping it published."
                : "This course is currently a draft. You can keep it as Draft or publish it live for learners to enroll."
              : "Creating a new course: Choose 'Save as Draft' to finish authoring later, or 'Publish Course' to release it to the platform."}
          </span>
        </div>

        {/* Buttons Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-richblack-700/80 pt-5">
          {/* Back Button */}
          <button
            disabled={loading}
            type="button"
            onClick={goBack}
            className="inline-flex cursor-pointer items-center gap-x-2 rounded-lg border border-richblack-600 bg-richblack-700 px-5 py-2.5 text-sm font-semibold text-richblack-100 transition-colors hover:bg-richblack-600 hover:text-white disabled:opacity-50"
          >
            <FiArrowLeft />
            <span>Back to Builder</span>
          </button>

          {/* Action Buttons: Add Course vs Edit Course workflows */}
          <div className="flex flex-wrap items-center gap-3">
            {editCourse ? (
              // EDIT COURSE MODE
              isAlreadyPublished ? (
                <>
                  {/* Option to unpublish / move to draft */}
                  <button
                    disabled={loading}
                    type="button"
                    onClick={() => executeStatusUpdate(COURSE_STATUS.DRAFT)}
                    className="inline-flex cursor-pointer items-center gap-x-2 rounded-lg border border-richblack-600 bg-richblack-800 px-4 py-2.5 text-sm font-semibold text-richblack-200 transition-all hover:bg-richblack-700 hover:text-white disabled:opacity-50"
                  >
                    <FiEyeOff className="text-pink-300" />
                    <span>Unpublish to Draft</span>
                  </button>

                  {/* Option to keep published / save changes */}
                  <button
                    disabled={loading}
                    type="button"
                    onClick={() => executeStatusUpdate(COURSE_STATUS.PUBLISHED)}
                    className="inline-flex cursor-pointer items-center gap-x-2 rounded-lg bg-yellow-50 px-5 py-2.5 text-sm font-bold text-richblack-900 shadow-md transition-all hover:bg-yellow-100 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
                  >
                    <FiCheckCircle className="text-base" />
                    <span>{loading ? "Saving..." : "Save & Keep Published"}</span>
                  </button>
                </>
              ) : (
                <>
                  {/* Option to save as draft */}
                  <button
                    disabled={loading}
                    type="button"
                    onClick={() => executeStatusUpdate(COURSE_STATUS.DRAFT)}
                    className="inline-flex cursor-pointer items-center gap-x-2 rounded-lg border border-richblack-600 bg-richblack-800 px-4 py-2.5 text-sm font-semibold text-richblack-200 transition-all hover:bg-richblack-700 hover:text-white disabled:opacity-50"
                  >
                    <FiSave />
                    <span>Save as Draft</span>
                  </button>

                  {/* Option to publish */}
                  <button
                    disabled={loading}
                    type="button"
                    onClick={() => executeStatusUpdate(COURSE_STATUS.PUBLISHED)}
                    className="inline-flex cursor-pointer items-center gap-x-2 rounded-lg bg-yellow-50 px-5 py-2.5 text-sm font-bold text-richblack-900 shadow-md transition-all hover:bg-yellow-100 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
                  >
                    <FiGlobe className="text-base" />
                    <span>{loading ? "Publishing..." : "Publish Course"}</span>
                  </button>
                </>
              )
            ) : (
              // ADD COURSE MODE
              <>
                <button
                  disabled={loading}
                  type="button"
                  onClick={() => executeStatusUpdate(COURSE_STATUS.DRAFT)}
                  className="inline-flex cursor-pointer items-center gap-x-2 rounded-lg border border-richblack-600 bg-richblack-800 px-5 py-2.5 text-sm font-semibold text-richblack-200 transition-all hover:bg-richblack-700 hover:text-white disabled:opacity-50"
                >
                  <FiSave className="text-yellow-50" />
                  <span>Save as Draft</span>
                </button>

                <button
                  disabled={loading}
                  type="button"
                  onClick={() => executeStatusUpdate(selectedStatus || COURSE_STATUS.PUBLISHED)}
                  className="inline-flex cursor-pointer items-center gap-x-2 rounded-lg bg-yellow-50 px-6 py-2.5 text-sm font-bold text-richblack-900 shadow-md transition-all hover:bg-yellow-100 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
                >
                  <FiCheckCircle className="text-base" />
                  <span>
                    {loading
                      ? "Saving..."
                      : selectedStatus === COURSE_STATUS.DRAFT
                      ? "Save Draft"
                      : "Publish Course"}
                  </span>
                </button>
              </>
            )}
          </div>
        </div>
      </form>
    </div>
  )
}
