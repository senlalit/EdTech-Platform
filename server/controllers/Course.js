
const mongoose = require("mongoose")
const Course = require("../models/Course")
const Category = require("../models/Category")
const Section = require("../models/Section")
const SubSection = require("../models/SubSection")
const User = require("../models/User")
const { uploadImageToCloudinary } = require("../utils/imageUploader")
const CourseProgress = require("../models/CourseProgress")
const { convertSecondsToDuration } = require("../utils/secToDuration")

// Create a new course
exports.createCourse = async (req, res) => {
  try {
    const userId = req.user.id
    let {
      courseName,
      courseDescription,
      whatYouWillLearn,
      price,
      tag: _tag,
      category,
      status,
      instructions: _instructions,
    } = req.body

    const thumbnail = req.files?.thumbnailImage
    const tag = JSON.parse(_tag || "[]")
    const instructions = JSON.parse(_instructions || "[]")

    if (
      !courseName ||
      !courseDescription ||
      !whatYouWillLearn ||
      price === undefined ||
      !tag.length ||
      !thumbnail ||
      !category ||
      !instructions.length
    ) {
      return res.status(400).json({
        success: false,
        message: "All Fields are Mandatory",
      })
    }

    if (!status) status = "Draft"

    const instructorDetails = await User.findById(userId)

    if (!instructorDetails) {
      return res.status(404).json({
        success: false,
        message: "Instructor Details Not Found",
      })
    }

    const categoryDetails = await Category.findById(category)

    if (!categoryDetails) {
      return res.status(404).json({
        success: false,
        message: "Category Details Not Found",
      })
    }

    const thumbnailImage = await uploadImageToCloudinary(
      thumbnail,
      process.env.FOLDER_NAME
    )

    const newCourse = await Course.create({
      courseName,
      courseDescription,
      instructor: instructorDetails._id,
      whatYouWillLearn,
      price,
      tag,
      category: categoryDetails._id,
      thumbnail: thumbnailImage.secure_url,
      status,
      instructions,
    })

    await User.findByIdAndUpdate(instructorDetails._id, {
      $push: { courses: newCourse._id },
    })

    await Category.findByIdAndUpdate(category, {
      $push: { courses: newCourse._id },
    })

    return res.status(200).json({
      success: true,
      data: newCourse,
      message: "Course Created Successfully",
    })
  } catch (error) {
    console.error("CREATE COURSE ERROR:", error)
    return res.status(500).json({
      success: false,
      message: "Failed to create course",
      error: error.message,
    })
  }
}

// Edit course details
exports.editCourse = async (req, res) => {
  try {
    const { courseId } = req.body
    const course = await Course.findById(courseId)

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      })
    }

    if (req.files?.thumbnailImage) {
      const thumbnailImage = await uploadImageToCloudinary(
        req.files.thumbnailImage,
        process.env.FOLDER_NAME
      )
      course.thumbnail = thumbnailImage.secure_url
    }

    const updates = req.body

    for (const key in updates) {
      if (key === "courseId") continue

      if (key === "tag" || key === "instructions") {
        course[key] =
          typeof updates[key] === "string"
            ? JSON.parse(updates[key])
            : updates[key]
      } else {
        course[key] = updates[key]
      }
    }

    await course.save()

    const updatedCourse = await Course.findById(courseId)
      .populate({
        path: "instructor",
        populate: { path: "additionalDetails" },
      })
      .populate("category")
      .populate("ratingAndReviews")
      .populate({
        path: "courseContent",
        populate: { path: "subSection" },
      })

    return res.status(200).json({
      success: true,
      message: "Course updated successfully",
      data: updatedCourse,
    })
  } catch (error) {
    console.error("EDIT COURSE ERROR:", error)
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    })
  }
}

// Get all published courses
exports.getAllCourses = async (req, res) => {
  try {
    const allCourses = await Course.find(
      { status: "Published" },
      {
        courseName: 1,
        courseDescription: 1,
        price: 1,
        thumbnail: 1,
        instructor: 1,
        ratingAndReviews: 1,
        studentsEnrolled: 1,
        category: 1,
        tag: 1,
        courseContent: 1,
        instructions: 1,
        whatYouWillLearn: 1,
        status: 1,
        createdAt: 1,
      }
    )
      .populate({
        path: "instructor",
        select: "firstName lastName email image",
      })
      .populate("category", "name description")
      .populate("ratingAndReviews")
      .populate({
        path: "courseContent",
        populate: {
          path: "subSection",
          select: "title timeDuration",
        },
      })
      .sort({ createdAt: -1 })
      .exec()

    return res.status(200).json({
      success: true,
      data: allCourses,
    })
  } catch (error) {
    console.error("GET ALL COURSES ERROR:", error)
    return res.status(500).json({
      success: false,
      message: "Can't Fetch Course Data",
      error: error.message,
    })
  }
}

// Get course details
exports.getCourseDetails = async (req, res) => {
  try {
    const { courseId } = req.body

    const courseDetails = await Course.findById(courseId)
      .populate({
        path: "instructor",
        populate: { path: "additionalDetails" },
      })
      .populate("category")
      .populate("ratingAndReviews")
      .populate({
        path: "courseContent",
        populate: {
          path: "subSection",
          select: "-videoUrl",
        },
      })
      .exec()

    if (!courseDetails) {
      return res.status(404).json({
        success: false,
        message: `Could not find course with id: ${courseId}`,
      })
    }

    let totalDurationInSeconds = 0

    ;(courseDetails.courseContent || []).forEach((content) => {
      if (content && Array.isArray(content.subSection)) {
        content.subSection.forEach((subSection) => {
          if (subSection) {
            totalDurationInSeconds +=
              parseInt(subSection.timeDuration, 10) || 0
          }
        })
      }
    })

    return res.status(200).json({
      success: true,
      data: {
        courseDetails,
        totalDuration: convertSecondsToDuration(totalDurationInSeconds),
      },
    })
  } catch (error) {
    console.error("GET COURSE DETAILS ERROR:", error)
    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Get full course details for an authenticated student
exports.getFullCourseDetails = async (req, res) => {
  try {
    const { courseId } = req.body
    const userId = req.user?.id || req.user?._id

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      })
    }

    const courseDetails = await Course.findById(courseId)
      .populate({
        path: "instructor",
        populate: { path: "additionalDetails" },
      })
      .populate("category")
      .populate("ratingAndReviews")
      .populate({
        path: "courseContent",
        populate: { path: "subSection" },
      })
      .exec()

    if (!courseDetails) {
      return res.status(404).json({
        success: false,
        message: `Could not find course with id: ${courseId}`,
      })
    }

    const courseProgressCount = await CourseProgress.findOne({
      courseID: courseId,
      userId,
    })

    let totalDurationInSeconds = 0

    ;(courseDetails.courseContent || []).forEach((content) => {
      if (content && Array.isArray(content.subSection)) {
        content.subSection.forEach((subSection) => {
          if (subSection) {
            totalDurationInSeconds +=
              parseInt(subSection.timeDuration, 10) || 0
          }
        })
      }
    })

    return res.status(200).json({
      success: true,
      data: {
        courseDetails,
        totalDuration: convertSecondsToDuration(totalDurationInSeconds),
        completedVideos: courseProgressCount?.completedVideos || [],
      },
    })
  } catch (error) {
    console.error("GET FULL COURSE DETAILS ERROR:", error)
    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// Update lecture completion progress
exports.updateCourseProgress = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id
    const { courseId, subsectionId } = req.body

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      })
    }

    if (
      !mongoose.Types.ObjectId.isValid(courseId) ||
      !mongoose.Types.ObjectId.isValid(subsectionId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid course ID and subsection ID are required",
      })
    }

    const course = await Course.findById(courseId).select("courseContent")

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      })
    }

    const section = await Section.findOne({
      _id: { $in: course.courseContent },
      subSection: subsectionId,
    })

    if (!section) {
      return res.status(404).json({
        success: false,
        message: "Lecture does not belong to this course",
      })
    }

    let progress = await CourseProgress.findOne({
      courseID: courseId,
      userId,
    })

    if (!progress) {
      progress = await CourseProgress.create({
        courseID: courseId,
        userId,
        completedVideos: [subsectionId],
      })
    } else {
      await CourseProgress.updateOne(
        { _id: progress._id },
        { $addToSet: { completedVideos: subsectionId } }
      )

      progress = await CourseProgress.findById(progress._id)
    }

    return res.status(200).json({
      success: true,
      message: "Lecture marked as completed",
      data: progress,
    })
  } catch (error) {
    console.error("UPDATE COURSE PROGRESS ERROR:", error)
    return res.status(500).json({
      success: false,
      message: error.message || "Could not update course progress",
    })
  }
}

// Get courses for an instructor
exports.getInstructorCourses = async (req, res) => {
  try {
    const instructorId = req.user.id

    const instructorCourses = await Course.find({
      instructor: instructorId,
    }).sort({ createdAt: -1 })

    return res.status(200).json({
      success: true,
      data: instructorCourses,
    })
  } catch (error) {
    console.error("GET INSTRUCTOR COURSES ERROR:", error)
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve instructor courses",
      error: error.message,
    })
  }
}

// Delete a course
exports.deleteCourse = async (req, res) => {
  try {
    const courseId = req.body?.courseId || req.query?.courseId

    if (!courseId) {
      return res.status(400).json({
        success: false,
        message: "Course ID is required",
      })
    }

    const course = await Course.findById(courseId)

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      })
    }

    // Unenroll students from the course
    const students = Array.isArray(course.studentsEnrolled)
      ? course.studentsEnrolled
      : []

    for (const studentId of students) {
      if (studentId) {
        await User.findByIdAndUpdate(studentId, {
          $pull: { courses: courseId },
        })
      }
    }

    // Also pull from instructor's courses list
    if (course.instructor) {
      await User.findByIdAndUpdate(course.instructor, {
        $pull: { courses: courseId },
      })
    }

    // Pull from category's courses list
    if (course.category) {
      await Category.findByIdAndUpdate(course.category, {
        $pull: { courses: courseId },
      })
    }

    // Delete sections and sub-sections
    const sections = Array.isArray(course.courseContent)
      ? course.courseContent
      : []

    for (const sectionId of sections) {
      if (!sectionId) continue
      const section = await Section.findById(sectionId)

      if (section && Array.isArray(section.subSection)) {
        for (const subSectionId of section.subSection) {
          if (subSectionId) {
            await SubSection.findByIdAndDelete(subSectionId)
          }
        }
      }

      await Section.findByIdAndDelete(sectionId)
    }

    // Delete the course
    await Course.findByIdAndDelete(courseId)

    return res.status(200).json({
      success: true,
      message: "Course deleted successfully",
    })
  } catch (error) {
    console.error("DELETE COURSE ERROR:", error)
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    })
  }
}
