
const RatingAndReview = require("../models/RatingAndRaview")
const Course = require("../models/Course")
const User = require("../models/User")
const mongoose = require("mongoose")

// Create a rating and review
exports.createRating = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id
    const { rating, review, courseId } = req.body

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User authentication required",
      })
    }

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({
        success: false,
        message: "A valid course ID is required",
      })
    }

    const numericRating = Number(rating)

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be an integer between 1 and 5",
      })
    }

    if (typeof review !== "string" || !review.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please write your review",
      })
    }

    const [course, student] = await Promise.all([
      Course.findById(courseId).select("studentsEnrolled courseName"),
      User.findById(userId).select("courses accountType"),
    ])

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      })
    }

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student account not found",
      })
    }

    const courseStudents = Array.isArray(course.studentsEnrolled)
      ? course.studentsEnrolled
      : []

    const userCourses = Array.isArray(student.courses)
      ? student.courses
      : []

    const enrolledInCourse = courseStudents.some(
      (id) => id.toString() === userId.toString()
    )

    const enrolledInUser = userCourses.some(
      (id) => id.toString() === courseId.toString()
    )

    console.log("ENROLLMENT CHECK:", {
      courseName: course.courseName,
      userId: userId.toString(),
      courseEnrollmentMatch: enrolledInCourse,
      userEnrollmentMatch: enrolledInUser,
      courseStudentIds: courseStudents.map((id) => id.toString()),
      userCourseIds: userCourses.map((id) => id.toString()),
    })

    if (!enrolledInCourse && !enrolledInUser) {
      return res.status(403).json({
        success: false,
        message:
          "Enrollment record not found. Please verify your course enrollment.",
      })
    }

    const alreadyReviewed = await RatingAndReview.findOne({
      user: userId,
      course: courseId,
    })

    if (alreadyReviewed) {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this course",
      })
    }

    const ratingReview = await RatingAndReview.create({
      rating: numericRating,
      review: review.trim(),
      course: courseId,
      user: userId,
    })

    await Course.findByIdAndUpdate(courseId, {
      $addToSet: {
        ratingAndReviews: ratingReview._id,
      },
    })

    return res.status(201).json({
      success: true,
      message: "Rating and review created successfully",
      ratingReview,
    })
  } catch (error) {
    console.error("CREATE RATING ERROR:", error)

    return res.status(500).json({
      success: false,
      message: error.message || "Could not create rating and review",
    })
  }
}

// Get average rating
exports.getAverageRating = async (req, res) => {
  try {
    const { courseId } = req.body

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({
        success: false,
        message: "A valid course ID is required",
      })
    }

    const result = await RatingAndReview.aggregate([
      {
        $match: {
          course: new mongoose.Types.ObjectId(courseId),
        },
      },
      {
        $group: {
          _id: null,
          averageRating: { $avg: "$rating" },
        },
      },
    ])

    return res.status(200).json({
      success: true,
      averageRating: result.length ? result[0].averageRating : 0,
      message: result.length
        ? "Average rating fetched successfully"
        : "No ratings have been given yet",
    })
  } catch (error) {
    console.error("GET AVERAGE RATING ERROR:", error)

    return res.status(500).json({
      success: false,
      message: "Could not calculate average rating",
    })
  }
}

// Get all ratings and reviews (used by ReviewSlider)
exports.getAllRating = async (req, res) => {
  try {
    const allReviews = await RatingAndReview.find({})
      .sort({ rating: -1 })
      .populate({
        path: "user",
        select: "firstName lastName email image",
      })
      .populate({
        path: "course",
        select: "courseName",
      })
      .exec()

    return res.status(200).json({
      success: true,
      message: "All reviews fetched successfully",
      data: allReviews,
    })
  } catch (error) {
    console.error("GET ALL RATINGS ERROR:", error)

    return res.status(500).json({
      success: false,
      message: "Could not fetch ratings and reviews",
    })
  }
}

// Check whether the logged-in student has reviewed a specific course
exports.getUserCourseReview = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id
    const { courseId } = req.params

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      })
    }

    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID",
      })
    }

    const review = await RatingAndReview.findOne({
      user: userId,
      course: courseId,
    })

    return res.status(200).json({
      success: true,
      hasReviewed: Boolean(review),
      review: review || null,
    })
  } catch (error) {
    console.error("GET USER COURSE REVIEW ERROR:", error)

    return res.status(500).json({
      success: false,
      message: "Could not check existing review",
    })
  }
}
