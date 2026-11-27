import React, { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { useSelector } from "react-redux"
import { FiCheck, FiArrowRight } from "react-icons/fi"

import GetAvgRating from "../../../utils/avgRating"
import RatingStars from "../../common/RatingStars"

function Course_Card({ course, Height }) {
  const { user } = useSelector((state) => state.profile)
  const [avgReviewCount, setAvgReviewCount] = useState(0)

  useEffect(() => {
    const count = GetAvgRating(course?.ratingAndReviews)
    setAvgReviewCount(count)
  }, [course])

  const courseId = course?._id

  // Check if the current user has already purchased / enrolled in this course
  const studentsList = Array.isArray(course?.studentsEnrolled)
    ? course.studentsEnrolled
    : Array.isArray(course?.studentsEnroled)
    ? course.studentsEnroled
    : []

  const isEnrolled =
    Boolean(user?._id) &&
    (studentsList.some(
      (student) => String(student?._id ?? student) === String(user._id)
    ) ||
      (Array.isArray(user?.courses) &&
        user.courses.some(
          (c) => String(c?._id ?? c) === String(courseId)
        )))

  const targetLink = isEnrolled ? `/view-course/${courseId}` : `/courses/${courseId}`

  return (
    <Link to={targetLink} className="group block">
      <div className={`flex h-full flex-col overflow-hidden rounded-2xl border backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 ${
        isEnrolled
          ? "border-caribbeangreen-200/50 bg-richblack-800/80 hover:shadow-xl hover:shadow-caribbeangreen-200/10"
          : "border-richblack-800 bg-richblack-800/60 hover:border-yellow-50/50 hover:shadow-xl hover:shadow-yellow-50/5"
      }`}>
        {/* Thumbnail with overlay */}
        <div className="relative overflow-hidden">
          <img
            src={course?.thumbnail}
            alt={course?.courseName || "course thumbnail"}
            className={`${Height || "h-[200px]"} w-full object-cover transition-transform duration-500 group-hover:scale-105`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-richblack-900/80 via-transparent to-transparent opacity-80" />
          
          {/* Already Purchased Badge or Category Tag */}
          {isEnrolled ? (
            <span className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-caribbeangreen-200 px-3 py-1 text-xs font-extrabold text-richblack-900 shadow-lg">
              <FiCheck className="text-sm" /> Already Purchased
            </span>
          ) : (
            <span className="absolute bottom-3 right-3 rounded-full bg-richblack-900/90 px-2.5 py-0.5 text-xs font-semibold text-richblack-100 backdrop-blur-md border border-richblack-700">
              {course?.category?.name || "Premium Track"}
            </span>
          )}
        </div>

        {/* Course Details */}
        <div className="flex flex-1 flex-col justify-between p-5">
          <div className="space-y-2">
            <h3 className={`line-clamp-2 text-lg font-bold transition-colors ${
              isEnrolled ? "text-richblack-5 group-hover:text-caribbeangreen-100" : "text-richblack-5 group-hover:text-yellow-50"
            }`}>
              {course?.courseName}
            </h3>
            <p className="text-xs font-medium text-richblack-400">
              By {course?.instructor?.firstName} {course?.instructor?.lastName}
            </p>
          </div>

          <div className="mt-4 space-y-3">
            {/* Rating and count */}
            <div className="flex items-center gap-2">
              <span className="font-bold text-yellow-50">{avgReviewCount || 0}</span>
              <RatingStars Review_Count={avgReviewCount} Star_Size={18} />
              <span className="text-xs text-richblack-400">
                ({course?.ratingAndReviews?.length || 0})
              </span>
            </div>

            {/* Price & Action */}
            <div className="flex items-center justify-between border-t border-richblack-700/60 pt-3">
              {isEnrolled ? (
                <span className="text-xs font-extrabold uppercase tracking-wider text-caribbeangreen-100">
                  Enrolled &bull; Lifetime Access
                </span>
              ) : (
                <span className="text-xl font-extrabold text-richblack-5">
                  ₹{course?.price?.toLocaleString() || "Free"}
                </span>
              )}

              <span className={`text-xs font-semibold flex items-center gap-1 group-hover:underline ${
                isEnrolled ? "text-caribbeangreen-100 font-bold" : "text-yellow-50"
              }`}>
                {isEnrolled ? "Go to Classroom" : "Explore Course"} <FiArrowRight className="text-xs" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  )
}

export default Course_Card
