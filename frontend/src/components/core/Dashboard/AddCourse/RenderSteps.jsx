import React from "react"
import { FaCheck } from "react-icons/fa"
import { useDispatch, useSelector } from "react-redux"
import { setStep } from "../../../../slices/courseSlice"

import CourseBuilderForm from "./CourseBuilder/CourseBuilderForm"
import CourseInformationForm from "./CourseInformation/CourseInformationForm"
import PublishCourse from "./PublishCourse"

export default function RenderSteps() {
  const dispatch = useDispatch()
  const { step, editCourse } = useSelector((state) => state.course)

  const steps = [
    {
      id: 1,
      title: "Course Information",
    },
    {
      id: 2,
      title: "Course Builder",
    },
    {
      id: 3,
      title: "Publish",
    },
  ]

  return (
    <>
      {/* Step Numbers & Connecting Progress Lines */}
      <div className="relative mb-3 flex w-full items-center justify-between px-8 sm:px-16">
        {steps.map((item, index) => (
          <React.Fragment key={item.id}>
            <div className="flex flex-col items-center">
              <button
                type="button"
                onClick={() => {
                  if (editCourse) {
                    dispatch(setStep(item.id))
                  }
                }}
                className={`grid aspect-square w-10 place-items-center rounded-full border-2 text-sm font-bold transition-all duration-300 ${
                  step === item.id
                    ? "border-yellow-50 bg-yellow-900/40 text-yellow-50 shadow-[0_0_12px_rgba(255,214,10,0.4)]"
                    : step > item.id
                    ? "border-yellow-50 bg-yellow-50 text-richblack-900"
                    : "border-richblack-700 bg-richblack-800 text-richblack-400"
                } ${editCourse ? "cursor-pointer hover:scale-105" : ""}`}
              >
                {step > item.id ? (
                  <FaCheck className="text-xs" />
                ) : (
                  item.id
                )}
              </button>
            </div>

            {index !== steps.length - 1 && (
              <div
                className={`h-0.5 flex-1 transition-all duration-300 ${
                  step > item.id
                    ? "bg-yellow-50"
                    : "bg-richblack-700"
                }`}
              />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Step Labels */}
      <div className="relative mb-10 flex w-full select-none justify-between px-2 sm:px-8">
        {steps.map((item) => (
          <div
            className="flex min-w-[100px] flex-col items-center text-center"
            key={item.id}
          >
            <p
              className={`text-xs font-semibold tracking-wide transition-colors ${
                step >= item.id ? "text-yellow-50" : "text-richblack-400"
              }`}
            >
              {item.title}
            </p>
          </div>
        ))}
      </div>

      {/* Render specific component based on current step */}
      <div className="rounded-2xl border border-richblack-700 bg-richblack-800/90 p-6 sm:p-8 backdrop-blur-md shadow-xl">
        {step === 1 && <CourseInformationForm />}
        {step === 2 && <CourseBuilderForm />}
        {step === 3 && <PublishCourse />}
      </div>
    </>
  )
}
