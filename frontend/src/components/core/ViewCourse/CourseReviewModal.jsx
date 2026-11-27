import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { RxCross2 } from "react-icons/rx"
import { FiStar, FiCheckCircle } from "react-icons/fi"
import ReactStars from "react-rating-stars-component"
import { useSelector } from "react-redux"

import { createRating } from "../../../services/operations/courseDetailsAPI"
import IconBtn from "../../common/IconBtn"

export default function CourseReviewModal({ setReviewModal }) {
  const { user } = useSelector((state) => state.profile)
  const { token } = useSelector((state) => state.auth)
  const { courseEntireData } = useSelector((state) => state.viewCourse)

  const [submitError, setSubmitError] = useState("")

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      courseExperience: "",
      courseRating: 0,
    },
  })

  const rating = watch("courseRating")

  useEffect(() => {
    register("courseRating", {
      validate: (value) =>
        Number.isInteger(Number(value)) &&
        Number(value) >= 1 &&
        Number(value) <= 5
          ? true
          : "Please select a star rating",
    })
  }, [register])

  const ratingChanged = (newRating) => {
    setSubmitError("")
    setValue("courseRating", Number(newRating), {
      shouldValidate: true,
      shouldDirty: true,
    })
  }

  const onSubmit = async (data) => {
    setSubmitError("")

    if (!courseEntireData?._id) {
      setSubmitError("Course information is unavailable. Please try again.")
      return
    }

    const ratingValue = Number(data.courseRating)

    if (!Number.isInteger(ratingValue) || ratingValue < 1 || ratingValue > 5) {
      return
    }

    try {
      await createRating(
        {
          courseId: courseEntireData._id,
          rating: ratingValue,
          review: data.courseExperience.trim(),
        },
        token
      )

      setReviewModal(false)
    } catch (error) {
      console.error("SUBMIT REVIEW ERROR:", error)

      const status = error?.response?.status
      const message = error?.response?.data?.message

      if (status === 409) {
        setSubmitError(
          "You have already reviewed this course. You cannot submit another review."
        )
      } else if (status === 403) {
        setSubmitError(
          message || "You must be enrolled in this course to leave a review."
        )
      } else {
        setSubmitError(
          message || "Could not submit your review. Please try again."
        )
      }
    }
  }

  return (
    <div className="fixed inset-0 z-[1000] !mt-0 grid h-screen w-screen place-items-center overflow-auto bg-richblack-950/80 backdrop-blur-md px-4">
      <div className="my-10 w-full max-w-[600px] overflow-hidden rounded-2xl border border-richblack-800 bg-richblack-900 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-richblack-800 bg-richblack-800/60 px-6 py-4">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-yellow-50/10 text-yellow-50">
              <FiStar />
            </span>
            <p className="text-lg font-bold text-richblack-5">
              Add Course Review
            </p>
          </div>

          <button
            type="button"
            onClick={() => setReviewModal(false)}
            aria-label="Close review modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-richblack-400 hover:bg-richblack-800 hover:text-white transition-colors"
          >
            <RxCross2 className="text-xl" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="flex items-center gap-3 rounded-xl border border-richblack-800 bg-richblack-800/40 p-3">
            <img
              src={user?.image}
              alt={`${user?.firstName || "User"} profile`}
              className="aspect-square w-12 rounded-full object-cover border border-richblack-700"
            />

            <div>
              <p className="font-semibold text-sm text-richblack-5">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-xs text-caribbeangreen-100 flex items-center gap-1">
                <FiCheckCircle className="text-[10px]" /> Verified Learner &bull; Public Review
              </p>
            </div>
          </div>

          {submitError && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-pink-500/50 bg-pink-500/10 p-3 text-xs text-pink-200"
            >
              {submitError}
            </div>
          )}

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="mt-6 flex flex-col items-center"
          >
            <div className="py-2">
              <ReactStars
                count={5}
                value={Number(rating) || 0}
                onChange={ratingChanged}
                size={36}
                activeColor="#FFD60A"
                isHalf={false}
              />
            </div>

            {errors.courseRating && (
              <span className="mt-1 text-xs text-pink-200">
                {errors.courseRating.message}
              </span>
            )}

            <div className="mt-4 flex w-full flex-col space-y-2">
              <label
                className="text-xs font-semibold text-richblack-200"
                htmlFor="courseExperience"
              >
                Share your learning experience <sup className="text-pink-200">*</sup>
              </label>

              <textarea
                id="courseExperience"
                placeholder="What did you learn? How were the explanations, labs, and project implementations?"
                {...register("courseExperience", {
                  required: "Please add your experience",
                  validate: (value) =>
                    value.trim().length > 0 || "Review cannot be empty",
                })}
                onChange={() => setSubmitError("")}
                className="w-full rounded-xl border border-richblack-700 bg-richblack-800 p-3 text-sm text-richblack-5 placeholder-richblack-400 focus:border-yellow-50 focus:outline-none min-h-[120px] resize-y"
              />

              {errors.courseExperience && (
                <span className="text-xs text-pink-200">
                  {errors.courseExperience.message}
                </span>
              )}
            </div>

            <div className="mt-6 flex w-full justify-end gap-3">
              <button
                type="button"
                onClick={() => setReviewModal(false)}
                className="rounded-xl border border-richblack-700 bg-richblack-800 px-5 py-2 text-xs font-semibold text-richblack-200 hover:bg-richblack-700 transition-colors"
              >
                Cancel
              </button>

              <IconBtn
                text={isSubmitting ? "Submitting..." : "Submit Review"}
                type="submit"
                disabled={isSubmitting}
                customClasses="!py-2 !px-5 text-xs font-bold"
              />
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
