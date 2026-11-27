import { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "react-hot-toast"
import { IoAddCircleOutline } from "react-icons/io5"
import { MdNavigateNext } from "react-icons/md"
import { FiSave } from "react-icons/fi"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"

import {
  createSection,
  updateSection,
  editCourseDetails,
} from "../../../../../services/operations/courseDetailsAPI"
import {
  setCourse,
  setEditCourse,
  setStep,
  resetCourseState,
} from "../../../../../slices/courseSlice"
import { COURSE_STATUS } from "../../../../../utils/constants"
import IconBtn from "../../../../common/IconBtn"
import NestedView from "./NestedView"

export default function CourseBuilderForm() {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm()

  const { course, editCourse } = useSelector((state) => state.course)
  const { token } = useSelector((state) => state.auth)
  const [loading, setLoading] = useState(false)
  const [editSectionName, setEditSectionName] = useState(null)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  // handle form submission
  const onSubmit = async (data) => {
    setLoading(true)
    let result

    if (editSectionName) {
      result = await updateSection(
        {
          sectionName: data.sectionName,
          sectionId: editSectionName,
          courseId: course._id,
        },
        token
      )
    } else {
      result = await createSection(
        {
          sectionName: data.sectionName,
          courseId: course._id,
        },
        token
      )
    }
    if (result) {
      dispatch(setCourse(result))
      setEditSectionName(null)
      setValue("sectionName", "")
    }
    setLoading(false)
  }

  const cancelEdit = () => {
    setEditSectionName(null)
    setValue("sectionName", "")
  }

  const handleChangeEditSectionName = (sectionId, sectionName) => {
    if (editSectionName === sectionId) {
      cancelEdit()
      return
    }
    setEditSectionName(sectionId)
    setValue("sectionName", sectionName)
  }

  const goToNext = () => {
    if (!editCourse) {
      if (!course?.courseContent || course.courseContent.length === 0) {
        toast.error("Please add atleast one section")
        return
      }
      if (
        course.courseContent.some(
          (section) => !section?.subSection || section.subSection.length === 0
        )
      ) {
        toast.error("Please add atleast one lecture in each section")
        return
      }
    }
    dispatch(setStep(3))
  }

  const goBack = () => {
    dispatch(setStep(1))
    dispatch(setEditCourse(true))
  }

  // Save current progress to draft and exit
  const saveAsDraft = async () => {
    if (!course?._id) {
      toast.error("Course not initialized")
      return
    }
    const formData = new FormData()
    formData.append("courseId", course._id)
    formData.append("status", COURSE_STATUS.DRAFT)
    setLoading(true)
    const result = await editCourseDetails(formData, token)
    if (result) {
      dispatch(resetCourseState())
      navigate("/dashboard/my-courses")
    }
    setLoading(false)
  }

  return (
    <div className="space-y-8 rounded-md border-[1px] border-richblack-700 bg-richblack-800 p-6">
      <p className="text-2xl font-semibold text-richblack-5">Course Builder</p>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="flex flex-col space-y-2">
          <label className="text-sm text-richblack-5" htmlFor="sectionName">
            Section Name <sup className="text-pink-200">*</sup>
          </label>
          <input
            id="sectionName"
            disabled={loading}
            placeholder="Add a section to build your course"
            {...register("sectionName", { required: true })}
            className="form-style w-full"
          />
          {errors.sectionName && (
            <span className="ml-2 text-xs tracking-wide text-pink-200">
              Section name is required
            </span>
          )}
        </div>
        <div className="flex items-end gap-x-4">
          <IconBtn
            type="submit"
            disabled={loading}
            text={editSectionName ? "Edit Section Name" : "Create Section"}
            outline={true}
          >
            <IoAddCircleOutline size={20} className="text-yellow-50" />
          </IconBtn>
          {editSectionName && (
            <button
              type="button"
              onClick={cancelEdit}
              className="text-sm text-richblack-300 underline"
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>
      {course?.courseContent?.length > 0 && (
        <NestedView handleChangeEditSectionName={handleChangeEditSectionName} />
      )}
      {/* Navigation Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-richblack-700/60 pt-4">
        <button
          onClick={goBack}
          type="button"
          className="flex cursor-pointer items-center gap-x-2 rounded-lg border border-richblack-600 bg-richblack-700 px-5 py-2 text-sm font-semibold text-richblack-100 transition-colors hover:bg-richblack-600 hover:text-white"
        >
          Back
        </button>

        <div className="flex items-center gap-x-3">
          <button
            type="button"
            disabled={loading}
            onClick={saveAsDraft}
            className="flex cursor-pointer items-center gap-x-2 rounded-lg border border-richblack-600 bg-richblack-800 px-4 py-2 text-sm font-semibold text-richblack-200 transition-all hover:bg-richblack-700 hover:text-white disabled:opacity-50"
          >
            <FiSave className="text-yellow-50 text-base" />
            <span>Save as Draft</span>
          </button>

          <IconBtn disabled={loading} text="Next" onclick={goToNext}>
            <MdNavigateNext className="text-lg" />
          </IconBtn>
        </div>
      </div>
    </div>
  )
}
