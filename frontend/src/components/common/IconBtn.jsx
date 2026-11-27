import React from "react"

const IconBtn = ({
  text,
  onclick,
  children,
  disabled = false,
  outline = false,
  customClasses = "",
  type = "button",
}) => {
  return (
    <button
      disabled={disabled}
      onClick={onclick}
      type={type}
      className={`flex items-center justify-center gap-x-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-all duration-200 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
        outline
          ? "border border-yellow-50 bg-transparent text-yellow-50 hover:bg-yellow-50/10 active:scale-95"
          : "bg-yellow-50 text-richblack-900 shadow-[0_0_12px_rgba(255,214,10,0.25)] hover:bg-yellow-100 hover:shadow-[0_0_18px_rgba(255,214,10,0.4)] active:scale-95"
      } ${customClasses}`}
    >
      {children ? (
        <>
          <span>{text}</span>
          {children}
        </>
      ) : (
        <span>{text}</span>
      )}
    </button>
  )
}

export default IconBtn
