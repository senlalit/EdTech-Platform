import React from 'react'
import HighlightText from '../HomePage/HighlightText'
import CTAButton from "../../core/HomePage/Button"

const LearningGridArray = [
  {
    order: -1,
    heading: "World-Class Learning for",
    highlightText: "Anyone, Anywhere",
    description:
      "StudyNotion partners with more than 275+ leading universities and technology companies to bring flexible, affordable, job-relevant online engineering tracks to learners worldwide.",
    BtnText: "Explore Catalog",
    BtnLink: "/",
  },
  {
    order: 1,
    heading: "Curriculum Based on Industry Needs",
    description:
      "Save months of trial and error. The StudyNotion syllabus is engineered directly from live technical job requirements and architectural practices.",
  },
  {
    order: 2,
    heading: "Interactive Runtime Methods",
    description:
      "Write, debug, and ship production-ready applications with dual-pane code playgrounds and automated test suites.",
  },
  {
    order: 3,
    heading: "Verified Certification",
    description:
      "Demonstrate competency with verifiable credentials recognized by top tech employers and hiring networks worldwide.",
  },
  {
    order: 4,
    heading: "Automated Instant Feedback",
    description:
      "Get precise architectural grading on every code commit, module project, and assessment within seconds.",
  },
  {
    order: 5,
    heading: "Career & Interview Readiness",
    description:
      "Master algorithmic problem solving, system design whiteboarding, and behavioral engineering rounds.",
  },
]

const LearningGrid = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-4 max-w-maxContent mx-auto">
      {LearningGridArray.map((card, index) => {
        return (
          <div
            key={index}
            className={`${
              index === 0
                ? "md:col-span-2 lg:col-span-2 p-8 rounded-3xl bg-transparent"
                : "rounded-3xl border border-richblack-800 bg-richblack-800/40 p-8 backdrop-blur-sm transition-all duration-300 hover:border-yellow-50/40 hover:-translate-y-1 hover:shadow-xl hover:shadow-yellow-50/5 flex flex-col justify-between"
            } ${card.order === 3 ? "lg:col-start-2" : ""}`}
          >
            {card.order < 0 ? (
              <div className="flex flex-col gap-4">
                <div className="text-3xl lg:text-4xl font-extrabold text-richblack-5 leading-tight">
                  {card.heading}
                  <HighlightText text={card.highlightText} />
                </div>
                <p className="text-sm lg:text-base leading-relaxed text-richblack-300">
                  {card.description}
                </p>
                <div className="mt-4 w-fit">
                  <CTAButton active={true} linkto={card.BtnLink}>
                    {card.BtnText}
                  </CTAButton>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-richblack-700 bg-richblack-900 text-xs font-bold text-yellow-50">
                  0{card.order}
                </span>
                <h3 className="text-lg font-bold text-richblack-5">
                  {card.heading}
                </h3>
                <p className="text-sm leading-relaxed text-richblack-300">
                  {card.description}
                </p>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

export default LearningGrid
