
const Profile = require("../models/Profile")
const User = require("../models/User")
const Course = require("../models/Course")
const Section = require("../models/Section")
const CourseProgress = require("../models/CourseProgress")
const { uploadImageToCloudinary } = require("../utils/imageUploader")

// Update profile
exports.updateProfile = async (req, res) => {
  try {
    const { dateOfBirth = "", about = "", contactNumber } = req.body
    const id = req.user.id

    const userDetails = await User.findById(id)

    if (!userDetails) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      })
    }

    const profile = await Profile.findById(userDetails.additionalDetails)

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Profile not found",
      })
    }

    profile.dateOfBirth = dateOfBirth
    profile.about = about
    profile.contactNumber = contactNumber

    await profile.save()

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      profile,
    })
  } catch (error) {
    console.error("UPDATE PROFILE ERROR:", error)

    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Delete account
exports.deleteAccount = async (req, res) => {
  try {
    const id = req.user.id

    const user = await User.findById(id)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      })
    }

    await Profile.findByIdAndDelete(user.additionalDetails)
    await User.findByIdAndDelete(id)

    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
    })
  } catch (error) {
    console.error("DELETE ACCOUNT ERROR:", error)

    return res.status(500).json({
      success: false,
      message: "User could not be deleted successfully",
      error: error.message,
    })
  }
}

// Get all user details
exports.getAllUserDetails = async (req, res) => {
  try {
    const id = req.user.id

    const userDetails = await User.findById(id)
      .populate("additionalDetails")
      .exec()

    if (!userDetails) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      })
    }

    return res.status(200).json({
      success: true,
      message: "User data fetched successfully",
      data: userDetails,
    })
  } catch (error) {
    console.error("GET USER DETAILS ERROR:", error)

    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Update display picture
exports.updateDisplayPicture = async (req, res) => {
  try {
    const displayPicture = req.files?.displayPicture
    const userId = req.user.id

    if (!displayPicture) {
      return res.status(400).json({
        success: false,
        message: "Display picture is required",
      })
    }

    const image = await uploadImageToCloudinary(
      displayPicture,
      process.env.FOLDER_NAME,
      1000,
      1000
    )

    const updatedProfile = await User.findByIdAndUpdate(
      userId,
      { image: image.secure_url },
      { new: true }
    )

    if (!updatedProfile) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      })
    }

    return res.status(200).json({
      success: true,
      message: "Image updated successfully",
      data: updatedProfile,
    })
  } catch (error) {
    console.error("UPDATE DISPLAY PICTURE ERROR:", error)

    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Get enrolled courses with progress percentage
exports.getEnrolledCourses = async (req, res) => {
  try {
    const userId = req.user.id

    const userDetails = await User.findById(userId)
      .populate({
        path: "courses",
        populate: {
          path: "courseContent",
          populate: {
            path: "subSection",
          },
        },
      })
      .exec()

    if (!userDetails) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      })
    }

    const enrolledCourses = await Promise.all(
      (userDetails.courses || []).map(async (course) => {
        const sections = course.courseContent || []

        const totalLectures = sections.reduce(
          (total, section) =>
            total + (section.subSection?.length || 0),
          0
        )

        const progressRecord = await CourseProgress.findOne({
          courseID: course._id,
          userId,
        })

        const completedVideoIds = (
          progressRecord?.completedVideos || []
        ).map((id) => id.toString())

        const courseLectureIds = new Set(
          sections.flatMap((section) =>
            (section.subSection || []).map((lecture) =>
              lecture._id.toString()
            )
          )
        )

        const completedLectures = completedVideoIds.filter((id) =>
          courseLectureIds.has(id)
        ).length

        const progressPercentage =
          totalLectures > 0
            ? Math.round((completedLectures / totalLectures) * 100)
            : 0

        return {
          ...course.toObject(),
          progressPercentage: Math.min(100, progressPercentage),
        }
      })
    )

    return res.status(200).json({
      success: true,
      data: enrolledCourses,
    })
  } catch (error) {
    console.error("GET ENROLLED COURSES ERROR:", error)

    return res.status(500).json({
      success: false,
      message: error.message || "Could not fetch enrolled courses",
    })
  }
}

// Instructor dashboard statistics
exports.instructorDashboard = async (req, res) => {
  try {
    const instructorId = req.user.id

    const courseDetails = await Course.find({
      instructor: instructorId,
    }).lean()

    const courseData = courseDetails.map((course) => {
      const totalStudentsEnrolled =
        course.studentsEnrolled?.length || 0

      const totalAmountGenerated =
        totalStudentsEnrolled * (Number(course.price) || 0)

      return {
        _id: course._id,
        courseName: course.courseName,
        courseDescription: course.courseDescription,
        totalStudentsEnrolled,
        totalAmountGenerated,
      }
    })

    console.log(
      "INSTRUCTOR DASHBOARD STATS:",
      courseData.map((course) => ({
        courseId: course._id.toString(),
        courseName: course.courseName,
        totalStudentsEnrolled: course.totalStudentsEnrolled,
        totalAmountGenerated: course.totalAmountGenerated,
      }))
    )

    return res.status(200).json({
      success: true,
      courses: courseData,
    })
  } catch (error) {
    console.error("INSTRUCTOR DASHBOARD ERROR:", error)

    return res.status(500).json({
      success: false,
      message: "Could not fetch instructor dashboard",
    })
  }
}
