
import React from "react"
import { useDispatch, useSelector } from "react-redux"
import { RiDeleteBin6Line } from "react-icons/ri"
import { HiOutlineShoppingBag } from "react-icons/hi"
import { GiNinjaStar } from "react-icons/gi"
import ReactStars from "react-rating-stars-component"

import { removeFromCart } from "../../../../slices/cartSlice"

const RenderCartCourses = () => {
  const { cart } = useSelector((state) => state.cart)
  const dispatch = useDispatch()

  return (
    <div className="flex flex-col gap-5">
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

        return (
          <div
            key={course._id}
            className="group rounded-2xl border border-richblack-700 bg-richblack-800 p-4 transition-all duration-300 hover:border-yellow-100/40 hover:shadow-[0_8px_30px_rgba(0,0,0,0.18)] sm:p-5"
          >
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              {/* Course thumbnail */}
              <div className="relative shrink-0 overflow-hidden rounded-xl bg-richblack-700 sm:w-48">
                <img
                  src={course?.thumbnail}
                  alt={course?.courseName || "Course thumbnail"}
                  className="h-44 w-full object-cover transition-transform duration-300 group-hover:scale-105 sm:h-32"
                />
                <span className="absolute bottom-2 left-2 rounded-full bg-richblack-900/90 px-3 py-1 text-xs text-yellow-100">
                  Course
                </span>
              </div>

              {/* Course details */}
              <div className="min-w-0 flex-1">
                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-yellow-100">
                  {categoryName || "Learning"}
                </p>

                <h2 className="text-xl font-semibold text-richblack-5 transition-colors group-hover:text-yellow-100 sm:text-2xl">
                  {course?.courseName || "Untitled Course"}
                </h2>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="font-bold text-yellow-100">
                    {averageRating.toFixed(1)}
                  </span>

                  <ReactStars
                    count={5}
                    value={averageRating}
                    size={18}
                    edit={false}
                    activeColor="#FACC15"
                    emptyIcon={<GiNinjaStar />}
                    fullIcon={<GiNinjaStar />}
                  />

                  <span className="text-sm text-richblack-300">
                    {ratings.length}{" "}
                    {ratings.length === 1 ? "rating" : "ratings"}
                  </span>
                </div>

                <p className="mt-3 text-sm text-richblack-300">
                  Learn at your own pace
                </p>
              </div>

              {/* Price and remove */}
              <div className="flex items-center justify-between gap-4 border-t border-richblack-700 pt-4 sm:min-w-[125px] sm:flex-col sm:items-end sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                <p className="text-2xl font-bold text-yellow-100">
                  ₹{Number(course?.price) || 0}
                </p>

                <button
                  type="button"
                  onClick={() => dispatch(removeFromCart(course._id))}
                  className="flex items-center gap-2 rounded-lg border border-pink-500/30 px-3 py-2 text-sm text-pink-200 transition hover:border-pink-400 hover:bg-pink-500/10"
                >
                  <RiDeleteBin6Line size={17} />
                  Remove
                </button>
              </div>
            </div>
          </div>
        )
      })}

      {cart.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-richblack-600 bg-richblack-800 px-5 py-14 text-center">
          <div className="mb-4 rounded-full bg-richblack-700 p-4 text-yellow-100">
            <HiOutlineShoppingBag size={34} />
          </div>
          <h2 className="text-xl font-semibold text-richblack-5">
            Your cart is waiting
          </h2>
          <p className="mt-2 text-sm text-richblack-300">
            Explore courses and add something you would love to learn.
          </p>
        </div>
      )}
    </div>
  )
}

export default RenderCartCourses
