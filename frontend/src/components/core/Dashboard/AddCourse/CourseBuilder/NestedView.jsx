import React, { useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { RxDropdownMenu } from "react-icons/rx"
import { MdEdit } from "react-icons/md"
import { RiDeleteBin6Line } from "react-icons/ri"
import { BiDownArrow } from "react-icons/bi"
import { AiOutlinePlus } from "react-icons/ai"
import { FiPlayCircle, FiVideo, FiClock, FiCheckCircle } from "react-icons/fi"

import SubSectionModal from "./SubSectionModal"
import ConfirmationModal from "../../../../common/ConfirmationModal"
import {
  deleteSection,
  deleteSubSection,
} from "../../../../../services/operations/courseDetailsAPI"
import { setCourse } from "../../../../../slices/courseSlice"

const NestedView = ({ handleChangeEditSectionName }) => {
  const { course } = useSelector((state) => state.course)
  const { token } = useSelector((state) => state.auth)
  const dispatch = useDispatch()

  const [addSubSection, setAddSubSection] = useState(null)
  const [viewSubSection, setViewSubSection] = useState(null)
  const [editSubSection, setEditSubSection] = useState(null)
  const [confirmationModal, setConfirmationModal] = useState(null)

  const handleDeleteSection = async (sectionId) => {
    const result = await deleteSection(
      {
        sectionId,
        courseId: course._id,
      },
      token
    )

    if (result) {
      dispatch(setCourse(result))
    }
    setConfirmationModal(null)
  }

  const handleDeleteSubSection = async (subSectionId, sectionId) => {
    const result = await deleteSubSection({
      subSectionId,
      sectionId,
      token,
    })
    if (result) {
      const updatedCourseContent = (course?.courseContent || []).map((sec) =>
        sec._id === sectionId ? result : sec
      )
      const updatedCourse = { ...course, courseContent: updatedCourseContent }
      dispatch(setCourse(updatedCourse))
    }
    setConfirmationModal(null)
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-richblack-700 bg-richblack-800/90 p-5 sm:p-6 backdrop-blur-md">
        {(!course?.courseContent || course.courseContent.length === 0) ? (
          <div className="py-8 text-center text-sm text-richblack-400">
            No sections created yet. Add a section above to begin building your curriculum.
          </div>
        ) : (
          course.courseContent.map((section) => (
            <details
              key={section._id}
              open
              className="group my-2 rounded-xl border border-richblack-700/80 bg-richblack-900/60 p-4 transition-all"
            >
              <summary className="flex cursor-pointer items-center justify-between gap-x-3 select-none">
                <div className="flex items-center gap-x-3">
                  <RxDropdownMenu className="text-xl text-richblack-400" />
                  <p className="font-bold text-sm sm:text-base text-richblack-5">
                    {section.sectionName}
                  </p>
                  <span className="rounded-full bg-richblack-800 px-2 py-0.5 text-[10px] font-semibold text-richblack-300 border border-richblack-700">
                    {(section?.subSection || []).length} lectures
                  </span>
                </div>

                <div className="flex items-center gap-x-3">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault()
                      handleChangeEditSectionName(section._id, section.sectionName)
                    }}
                    className="rounded-lg p-1.5 text-richblack-300 transition-colors hover:bg-richblack-800 hover:text-yellow-50"
                    title="Rename Section"
                  >
                    <MdEdit size={16} />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault()
                      setConfirmationModal({
                        text1: "Delete this Section?",
                        text2: "All the video lectures and assets in this section will be permanently deleted.",
                        btn1Text: "Delete",
                        btn2Text: "Cancel",
                        btn1Handler: () => handleDeleteSection(section._id),
                        btn2Handler: () => setConfirmationModal(null),
                      })
                    }}
                    className="rounded-lg p-1.5 text-richblack-300 transition-colors hover:bg-pink-900/30 hover:text-pink-200"
                    title="Delete Section"
                  >
                    <RiDeleteBin6Line size={16} />
                  </button>

                  <span className="text-richblack-600">|</span>
                  <BiDownArrow className="text-sm text-richblack-400 transition-transform duration-200 group-open:rotate-180" />
                </div>
              </summary>

              {/* Sub-sections / Lectures list */}
              <div className="mt-4 space-y-2 border-t border-richblack-700/60 pt-3 pl-2 sm:pl-6">
                {(section?.subSection || []).length === 0 ? (
                  <p className="text-xs text-richblack-500 py-1">
                    No lectures added to this section yet.
                  </p>
                ) : (
                  section.subSection.map((lecture) => (
                    <div
                      key={lecture?._id}
                      onClick={() => setViewSubSection(lecture)}
                      className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-richblack-800 bg-richblack-800/60 p-3 transition-all hover:border-yellow-50/40 hover:bg-richblack-800"
                    >
                      <div className="flex items-center gap-x-3 min-w-0 flex-1">
                        {lecture?.videoUrl ? (
                          <FiPlayCircle className="text-base text-yellow-50 shrink-0" />
                        ) : (
                          <FiVideo className="text-base text-richblack-400 shrink-0" />
                        )}
                        <span className="truncate text-xs sm:text-sm font-semibold text-richblack-100">
                          {lecture.title}
                        </span>

                        {lecture?.videoUrl && (
                          <span className="shrink-0 hidden sm:inline-flex items-center gap-1 rounded-full bg-caribbeangreen-200/10 px-2 py-0.5 text-[10px] font-bold text-caribbeangreen-100 border border-caribbeangreen-200/30">
                            <FiCheckCircle className="text-[10px]" /> Video Uploaded
                          </span>
                        )}

                        {lecture.timeDuration && (
                          <span className="shrink-0 hidden sm:flex items-center gap-1 text-[11px] text-richblack-400 font-mono">
                            <FiClock className="text-[10px]" /> {lecture.timeDuration}
                          </span>
                        )}
                      </div>

                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="flex items-center gap-x-2 shrink-0"
                      >
                        <button
                          type="button"
                          onClick={() => setViewSubSection(lecture)}
                          className="rounded-lg bg-richblack-700/70 px-2.5 py-1 text-[11px] font-semibold text-yellow-50 hover:bg-yellow-50 hover:text-richblack-900 transition-colors"
                        >
                          Preview Video
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setEditSubSection({
                              ...lecture,
                              sectionId: section._id,
                            })
                          }
                          className="rounded-lg p-1.5 text-richblack-300 hover:bg-richblack-700 hover:text-white transition-colors"
                          title="Edit Lecture Video & Details"
                        >
                          <MdEdit size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setConfirmationModal({
                              text1: "Delete this Lecture?",
                              text2: `Are you sure you want to delete "${lecture.title}"?`,
                              btn1Text: "Delete",
                              btn2Text: "Cancel",
                              btn1Handler: () =>
                                handleDeleteSubSection(lecture._id, section._id),
                              btn2Handler: () => setConfirmationModal(null),
                            })
                          }
                          className="rounded-lg p-1.5 text-richblack-300 hover:bg-pink-900/30 hover:text-pink-200 transition-colors"
                          title="Delete Lecture"
                        >
                          <RiDeleteBin6Line size={16} />
                        </button>
                      </div>
                    </div>
                  ))
                )}

                <button
                  type="button"
                  onClick={() => setAddSubSection(section._id)}
                  className="mt-3 flex items-center gap-x-2 rounded-xl border border-dashed border-yellow-50/40 bg-yellow-50/5 px-4 py-2 text-xs font-bold text-yellow-50 transition-colors hover:bg-yellow-50/10"
                >
                  <AiOutlinePlus className="text-sm" />
                  <span>Add Lecture with Video</span>
                </button>
              </div>
            </details>
          ))
        )}
      </div>

      {addSubSection && (
        <SubSectionModal
          modalData={addSubSection}
          setModalData={setAddSubSection}
          add={true}
        />
      )}

      {viewSubSection && (
        <SubSectionModal
          modalData={viewSubSection}
          setModalData={setViewSubSection}
          view={true}
        />
      )}

      {editSubSection && (
        <SubSectionModal
          modalData={editSubSection}
          setModalData={setEditSubSection}
          edit={true}
        />
      )}

      {confirmationModal && (
        <ConfirmationModal modalData={confirmationModal} />
      )}
    </div>
  )
}

export default NestedView
