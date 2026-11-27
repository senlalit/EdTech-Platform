import React from "react"
import IconBtn from "./IconBtn"

const ConfirmationModal = ({ modalData }) => {
  if (!modalData) return null

  return (
    <div className="fixed inset-0 z-[1000] !mt-0 grid place-items-center overflow-auto bg-richblack-900/70 backdrop-blur-sm p-4">
      <div className="w-11/12 max-w-[420px] rounded-2xl border border-richblack-700 bg-richblack-800 p-6 shadow-2xl shadow-black/80 transition-all">
        <p className="text-xl font-semibold text-richblack-5">
          {modalData?.text1}
        </p>
        <p className="mt-3 mb-6 text-sm leading-relaxed text-richblack-300">
          {modalData?.text2}
        </p>

        <div className="flex items-center gap-x-4">
          <IconBtn
            onclick={modalData?.btn1Handler}
            text={modalData?.btn1Text}
            customClasses="flex-1"
          />

          <button
            type="button"
            onClick={modalData?.btn2Handler}
            className="flex-1 cursor-pointer rounded-lg border border-richblack-600 bg-richblack-700 px-5 py-2.5 text-sm font-semibold text-richblack-100 transition-all duration-200 hover:bg-richblack-600 hover:text-white active:scale-95"
          >
            {modalData?.btn2Text}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmationModal
