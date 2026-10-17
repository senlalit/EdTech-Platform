
import React from "react"
import copy from "copy-to-clipboard"
import { toast } from "react-hot-toast"
import { BsFillCaretRightFill } from "react-icons/bs"
import { FaShareSquare } from "react-icons/fa"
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

  // Safely read course properties
  const thumbnailImage = course?.thumbnail
  const currentPrice = course?.price ?? 0
  const courseId = course?._id

  // Ensure studentsEnroled is always treated as an array
  const studentsEnroled = Array.isArray(course?.studentsEnroled)
    ? course.studentsEnroled
    : []

  const isEnrolled =
    Boolean(user?._id) &&
    studentsEnroled.some(
      (student) => String(student?._id ?? student) === String(user._id)
    )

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
      navigate("/dashboard/enrolled-courses")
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

  if (!course) {
    return null
  }

  return (
    <div className="flex flex-col gap-4 rounded-md bg-richblack-700 p-4 text-richblack-5">
      {/* Course Image */}
      <img
        src={thumbnailImage}
        alt={course?.courseName ?? "Course thumbnail"}
        className="max-h-[300px] min-h-[180px] w-[400px] overflow-hidden rounded-2xl object-cover md:max-w-full"
      />

      <div className="px-4">
        <div className="space-x-3 pb-4 text-3xl font-semibold">
          Rs. {currentPrice}
        </div>

        <div className="flex flex-col gap-4">
          <button
            className="yellowButton"
            onClick={
              isEnrolled
                ? () => navigate("/dashboard/enrolled-courses")
                : handleBuyCourse
            }
          >
            {isEnrolled ? "Go To Course" : "Buy Now"}
          </button>

          {!isEnrolled && (
            <button onClick={handleAddToCart} className="blackButton">
              Add to Cart
            </button>
          )}
        </div>

        <p className="pb-3 pt-6 text-center text-sm text-richblack-25">
          30-Day Money-Back Guarantee
        </p>

        <div>
          <p className="my-2 text-xl font-semibold">
            This Course Includes:
          </p>

          <div className="flex flex-col gap-3 text-sm text-caribbeangreen-100">
            {(Array.isArray(course?.instructions)
              ? course.instructions
              : []
            ).map((item, index) => (
              <p className="flex gap-2" key={index}>
                <BsFillCaretRightFill />
                <span>{item}</span>
              </p>
            ))}
          </div>
        </div>

        <div className="text-center">
          <button
            className="mx-auto flex items-center gap-2 py-6 text-yellow-100"
            onClick={handleShare}
          >
            <FaShareSquare size={15} />
            Share
          </button>
        </div>
      </div>
    </div>
  )
}

export default CourseDetailsCard
