import React from "react"

export default function Tab({ tabData, field, setField }) {
  return (
    <div className="flex bg-richblack-900/90 p-1 gap-x-1 my-5 rounded-2xl border border-richblack-800 max-w-max backdrop-blur-sm">
      {tabData.map((tab) => {
        const isActive = field === tab.type
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => setField(tab.type)}
            className={`py-2 px-5 rounded-xl text-xs font-bold transition-all duration-200 ${
              isActive
                ? "bg-yellow-50 text-richblack-900 shadow-md shadow-yellow-50/20"
                : "bg-transparent text-richblack-400 hover:text-richblack-5"
            }`}
          >
            {tab?.tabName}
          </button>
        )
      })}
    </div>
  )
}
