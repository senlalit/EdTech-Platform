import React from 'react'

const Stats = [
  { count: "5K+", label: "Active Learners" },
  { count: "250+", label: "Industrial Mentors" },
  { count: "200+", label: "Specialized Tracks" },
  { count: "50+", label: "Global Tech Awards" },
]

const StatsComponent = () => {
  return (
    <div className="border-y border-richblack-800 bg-richblack-800/50 backdrop-blur-md py-12">
      <div className="mx-auto max-w-maxContent px-4">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {Stats.map((data, index) => (
            <div
              key={index}
              className="flex flex-col items-center justify-center text-center space-y-2 border-r last:border-r-0 border-richblack-800/60"
            >
              <h3 className="text-3xl lg:text-5xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-yellow-50 to-caribbeangreen-100">
                {data.count}
              </h3>
              <p className="text-xs lg:text-sm font-semibold uppercase tracking-wider text-richblack-400">
                {data.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default StatsComponent
