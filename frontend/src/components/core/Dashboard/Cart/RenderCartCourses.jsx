import React from "react"
import { useDispatch, useSelector } from "react-redux"
import { RiDeleteBin6Line } from "react-icons/ri"
import { GiNinjaStar } from "react-icons/gi"
import { FiCheck } from "react-icons/fi"
import ReactStars from "react-rating-stars-component"

import { removeFromCart } from "../../../../slices/cartSlice"

const RenderCartCourses = () => {
  const { cart } = useSelector((state) => state.cart)
  const { user } = useSelector((state) => state.profile)
  const dispatch = useDispatch()

  return (
    <div className="flex flex-col gap-4">
      {cart.map((course) => {
        const ratings = Array.isArray(course?.ratingAndReviews)
          ? course.ratingAndReviews
          : []

        const averageRating =
          ratings.length > 0
            ? ratings.reduce(
                (sum, review) => sum + (Number(review?.rating) || 0),
                0
              ) / ratings.length
            : 0

        const categoryName =
          typeof course?.category === "object"
            ? course?.category?.name
            : course?.category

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
                (c) => String(c?._id ?? c) === String(course._id)
              )))

        return (
          <div
            key={course._id}
            className="group rounded-2xl border border-richblack-700 bg-richblack-800/90 p-4 transition-all duration-300 hover:border-richblack-600 hover:shadow-lg sm:p-5"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              {/* Thumbnail */}
              <div className="relative shrink-0 overflow-hidden rounded-xl bg-richblack-700 sm:w-44">
                <img
                  src={course?.thumbnail}
                  alt={course?.courseName || "Course thumbnail"}
                  className="h-40 w-full object-cover transition-transform duration-300 group-hover:scale-105 sm:h-28"
                />
                <span className="absolute bottom-2 left-2 rounded-full bg-richblack-900/90 px-2.5 py-0.5 text-[10px] font-semibold text-yellow-50 backdrop-blur-sm">
                  {categoryName || "Development"}
                </span>
              </div>

              {/* Course Info */}
              <div className="min-w-0 flex-1">
                <h3 className="text-lg font-semibold text-richblack-5 transition-colors group-hover:text-yellow-50">
                  {course?.courseName || "Untitled Course"}
                </h3>

                {isEnrolled && (
                  <div className="mt-1">
                    <span className="inline-flex items-center gap-1 rounded-full border border-caribbeangreen-200/40 bg-caribbeangreen-200/10 px-2.5 py-0.5 text-[11px] font-bold text-caribbeangreen-100">
                      <FiCheck className="text-xs" /> Already Purchased
                    </span>
                  </div>
                )}

                <p className="mt-1 line-clamp-1 text-xs text-richblack-400">
                  Instructor: {course?.instructor?.firstName} {course?.instructor?.lastName}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-yellow-50">
                    {averageRating.toFixed(1)}
                  </span>

                  <ReactStars
                    count={5}
                    value={averageRating}
                    size={16}
                    edit={false}
                    activeColor="#FFD60A"
                    emptyIcon={<GiNinjaStar />}
                    fullIcon={<GiNinjaStar />}
                  />

                  <span className="text-xs text-richblack-400">
                    ({ratings.length} {ratings.length === 1 ? "review" : "reviews"})
                  </span>
                </div>
              </div>

              {/* Price & Remove Action */}
              <div className="flex items-center justify-between gap-4 border-t border-richblack-700/60 pt-3 sm:min-w-[130px] sm:flex-col sm:items-end sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                <p className="text-xl font-bold text-yellow-50">
                  ₹{Number(course?.price) || 0}
                </p>

                <button
                  type="button"
                  onClick={() => dispatch(removeFromCart(course._id))}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-pink-500/30 px-3 py-1.5 text-xs font-semibold text-pink-200 transition-colors hover:border-pink-400 hover:bg-pink-500/10 active:scale-95"
                >
                  <RiDeleteBin6Line size={15} />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default RenderCartCourses
