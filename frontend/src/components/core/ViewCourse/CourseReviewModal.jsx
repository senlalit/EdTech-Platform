
import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { RxCross2 } from "react-icons/rx"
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
    <div className="fixed inset-0 z-[1000] !mt-0 grid h-screen w-screen place-items-center overflow-auto bg-white bg-opacity-10 backdrop-blur-sm">
      <div className="my-10 w-11/12 max-w-[700px] rounded-lg border border-richblack-400 bg-richblack-800">
        <div className="flex items-center justify-between rounded-t-lg bg-richblack-700 p-5">
          <p className="text-xl font-semibold text-richblack-5">
            Add Review
          </p>

          <button
            type="button"
            onClick={() => setReviewModal(false)}
            aria-label="Close review modal"
          >
            <RxCross2 className="text-2xl text-richblack-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="flex items-center justify-center gap-x-4">
            <img
              src={user?.image}
              alt={`${user?.firstName || "User"} profile`}
              className="aspect-square w-[50px] rounded-full object-cover"
            />

            <div>
              <p className="font-semibold text-richblack-5">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-sm text-richblack-5">
                Posting Publicly
              </p>
            </div>
          </div>

          {submitError && (
            <div
              role="alert"
              className="mx-auto mt-4 w-11/12 rounded-md border border-pink-500 bg-richblack-700 p-3 text-sm text-pink-200"
            >
              {submitError}
            </div>
          )}

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="mt-6 flex flex-col items-center"
          >
            <ReactStars
              count={5}
              value={Number(rating) || 0}
              onChange={ratingChanged}
              size={30}
              activeColor="#ffd700"
              isHalf={false}
            />

            {errors.courseRating && (
              <span className="mt-2 text-xs text-pink-200">
                {errors.courseRating.message}
              </span>
            )}

            <div className="mt-4 flex w-11/12 flex-col space-y-2">
              <label
                className="text-sm text-richblack-5"
                htmlFor="courseExperience"
              >
                Add Your Experience <sup className="text-pink-200">*</sup>
              </label>

              <textarea
                id="courseExperience"
                placeholder="Add Your Experience"
                {...register("courseExperience", {
                  required: "Please add your experience",
                  validate: (value) =>
                    value.trim().length > 0 || "Review cannot be empty",
                })}
                onChange={() => setSubmitError("")}
                className="form-style min-h-[130px] w-full resize-y"
              />

              {errors.courseExperience && (
                <span className="ml-2 text-xs tracking-wide text-pink-200">
                  {errors.courseExperience.message}
                </span>
              )}
            </div>

            <div className="mt-6 flex w-11/12 justify-end gap-x-2">
              <button
                type="button"
                onClick={() => setReviewModal(false)}
                className="flex cursor-pointer items-center gap-x-2 rounded-md bg-richblack-300 px-5 py-2 font-semibold text-richblack-900"
              >
                Cancel
              </button>

              <IconBtn
                text={isSubmitting ? "Saving..." : "Save"}
                type="submit"
                disabled={isSubmitting}
              />
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
