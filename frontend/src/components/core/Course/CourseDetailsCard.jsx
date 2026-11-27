import React from "react"
import copy from "copy-to-clipboard"
import { toast } from "react-hot-toast"
import { FiCheck, FiShare2, FiShield, FiClock, FiCheckCircle } from "react-icons/fi"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"

import { addToCart } from "../../../slices/cartSlice"
import { ACCOUNT_TYPE } from "../../../utils/constants"

function CourseDetailsCard({
  course,
  setConfirmationModal,
  handleBuyCourse,
}) {
  const { user } = useSelector((state) => state.profile)
  const { token } = useSelector((state) => state.auth)

  const navigate = useNavigate()
  const dispatch = useDispatch()

  const thumbnailImage = course?.thumbnail
  const currentPrice = course?.price ?? 0
  const courseId = course?._id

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

  const handleShare = async () => {
    try {
      const copied = copy(window.location.href)
      if (copied) {
        toast.success("Link copied to clipboard")
      } else {
        toast.error("Could not copy link")
      }
    } catch (error) {
      console.error("SHARE LINK ERROR:", error)
      toast.error("Could not copy link")
    }
  }

  const handleAddToCart = () => {
    if (user?.accountType === ACCOUNT_TYPE.INSTRUCTOR) {
      toast.error("You are an Instructor. You can't buy a course.")
      return
    }

    if (isEnrolled) {
      toast.success("You have already purchased this course! Opening classroom...")
      navigate(`/view-course/${courseId}`)
      return
    }

    if (token) {
      if (!courseId) {
        toast.error("Course details are unavailable")
        return
      }

      dispatch(addToCart(course))
      return
    }

    setConfirmationModal({
      text1: "You are not logged in!",
      text2: "Please login to add to cart",
      btn1Text: "Login",
      btn2Text: "Cancel",
      btn1Handler: () => navigate("/login"),
      btn2Handler: () => setConfirmationModal(null),
    })
  }

  const handleActionClick = () => {
    if (isEnrolled) {
      toast.success("You have already purchased this course! Opening classroom...")
      navigate(`/view-course/${courseId}`)
      return
    }
    handleBuyCourse()
  }

  if (!course) {
    return null
  }

  return (
    <div className={`flex flex-col gap-5 rounded-3xl border bg-richblack-800/95 p-6 text-richblack-5 shadow-2xl backdrop-blur-xl ${
      isEnrolled ? "border-caribbeangreen-200/40" : "border-richblack-700"
    }`}>
      {/* Thumbnail Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-richblack-700">
        <img
          src={thumbnailImage}
          alt={course?.courseName ?? "Course thumbnail"}
          className="aspect-video w-full object-cover transition-transform duration-300 hover:scale-105"
        />
        {isEnrolled ? (
          <div className="absolute top-3 left-3 rounded-full bg-caribbeangreen-200 px-3 py-1 text-xs font-bold text-richblack-900 shadow-md flex items-center gap-1">
            <FiCheck /> Already Purchased
          </div>
        ) : (
          <div className="absolute top-3 right-3 rounded-full bg-richblack-900/80 px-3 py-1 text-xs font-semibold text-yellow-50 backdrop-blur-md">
            Lifetime Access
          </div>
        )}
      </div>

      <div>
        {/* Pricing / Already Purchased Status */}
        {isEnrolled ? (
          <div className="rounded-2xl border border-caribbeangreen-200/30 bg-caribbeangreen-200/10 p-4 space-y-1">
            <div className="flex items-center gap-2 text-caribbeangreen-100 font-bold text-sm">
              <FiCheckCircle className="text-lg shrink-0" />
              <span>You have already purchased this course</span>
            </div>
            <p className="text-xs text-richblack-300">
              You own full lifetime access to this entire course, curriculum updates, and code assets.
            </p>
          </div>
        ) : (
          <div className="flex items-baseline justify-between border-b border-richblack-700/60 pb-4">
            <div>
              <span className="text-3xl font-extrabold text-yellow-50">
                ₹{currentPrice}
              </span>
              <span className="ml-2 text-sm text-richblack-400 line-through">
                ₹{Math.round(currentPrice * 2.2) || 7999}
              </span>
            </div>
            <span className="rounded-full bg-caribbeangreen-900/30 px-2.5 py-0.5 text-xs font-bold text-caribbeangreen-100 ring-1 ring-caribbeangreen-200/30">
              55% OFF
            </span>
          </div>
        )}

        {/* CTA Buttons */}
        <div className="mt-5 flex flex-col gap-3">
          <button
            type="button"
            className={isEnrolled ? "bg-caribbeangreen-200 hover:bg-caribbeangreen-100 text-richblack-900 font-extrabold py-3 px-4 rounded-xl shadow-lg transition-all text-center flex items-center justify-center gap-2" : "yellowButton w-full"}
            onClick={handleActionClick}
          >
            {isEnrolled && <FiCheckCircle className="text-lg" />}
            {isEnrolled ? "Go To Classroom" : "Buy Now / Enroll"}
          </button>

          {!isEnrolled && (
            <button
              type="button"
              onClick={handleAddToCart}
              className="blackButton w-full"
            >
              Add to Cart
            </button>
          )}
        </div>

        {/* Guarantee Banner */}
        <div className="my-4 flex items-center justify-center gap-1.5 text-xs text-richblack-300">
          <FiShield className="text-caribbeangreen-100" />
          <span>{isEnrolled ? "Verified Enrolled Student" : "30-Day Money-Back Guarantee"}</span>
        </div>

        {/* Course Includes Checklist */}
        <div className="border-t border-richblack-700/60 pt-4">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-richblack-200">
            This Course Includes:
          </p>

          <div className="flex flex-col gap-2.5 text-xs text-richblack-300">
            <div className="flex items-center gap-2">
              <FiClock className="text-yellow-50 shrink-0" />
              <span>Full lifetime access to curriculum updates</span>
            </div>
            {(Array.isArray(course?.instructions)
              ? course.instructions
              : []
            ).map((item, index) => (
              <div className="flex items-start gap-2" key={index}>
                <FiCheck className="text-caribbeangreen-100 mt-0.5 shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Share Button */}
        <div className="border-t border-richblack-700/60 pt-4 mt-4 text-center">
          <button
            type="button"
            className="inline-flex items-center gap-2 text-xs font-semibold text-yellow-50 hover:underline"
            onClick={handleShare}
          >
            <FiShare2 />
            <span>Share This Course</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default CourseDetailsCard
