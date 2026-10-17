
const express = require("express")
const router = express.Router()

const {
  createCourse,
  getAllCourses,
  getCourseDetails,
  getFullCourseDetails,
  editCourse,
  getInstructorCourses,
  deleteCourse,
} = require("../controllers/Course")

const {
  showAllCategories,
  createCategory,
  categoryPageDetails,
} = require("../controllers/Category")

const {
  createSection,
  updateSection,
  deleteSection,
} = require("../controllers/Section")

const {
  createSubSection,
  updateSubSection,
  deleteSubSection,
} = require("../controllers/Subsection")

const {
  createRating,
  getAverageRating,
  getAllRating,
  getUserCourseReview,
} = require("../controllers/RatingAndReview")

const {
  auth,
  isInstructor,
  isStudent,
  isAdmin,
} = require("../middlewares/auth")

// Validate every handler before registering routes
const handlers = {
  createCourse,
  getAllCourses,
  getCourseDetails,
  getFullCourseDetails,
  editCourse,
  getInstructorCourses,
  deleteCourse,
  showAllCategories,
  createCategory,
  categoryPageDetails,
  createSection,
  updateSection,
  deleteSection,
  createSubSection,
  updateSubSection,
  deleteSubSection,
  createRating,
  getAverageRating,
  getAllRating,
  getUserCourseReview,
  auth,
  isInstructor,
  isStudent,
  isAdmin,
}

const invalidHandlers = Object.entries(handlers)
  .filter(([, handler]) => typeof handler !== "function")
  .map(([name]) => name)

if (invalidHandlers.length > 0) {
  throw new Error(
    `Course routes: These handlers are missing or invalid: ${invalidHandlers.join(", ")}`
  )
}

// Course routes
router.post("/createCourse", auth, isInstructor, createCourse)
router.post("/editCourse", auth, isInstructor, editCourse)
router.get("/getAllCourses", getAllCourses)
router.post("/getCourseDetails", getCourseDetails)
router.get("/getInstructorCourses", auth, isInstructor, getInstructorCourses)

// Students can access full course details for learning
router.post("/getFullCourseDetails", auth, isStudent, getFullCourseDetails)

router.delete("/deleteCourse", auth, isInstructor, deleteCourse)

// Section routes
router.post("/addSection", auth, isInstructor, createSection)
router.post("/updateSection", auth, isInstructor, updateSection)
router.post("/deleteSection", auth, isInstructor, deleteSection)

// Subsection routes
router.post("/addSubSection", auth, isInstructor, createSubSection)
router.post("/updateSubSection", auth, isInstructor, updateSubSection)
router.post("/deleteSubSection", auth, isInstructor, deleteSubSection)

// Category routes
router.post("/createCategory", auth, isAdmin, createCategory)
router.get("/showAllCategories", showAllCategories)
router.post("/getCategoryPageDetails", categoryPageDetails)

// Rating and review routes
router.post("/createRating", auth, isStudent, createRating)

router.get(
  "/getUserCourseReview/:courseId",
  auth,
  isStudent,
  getUserCourseReview
)

router.get("/getAverageRating", getAverageRating)
router.get("/getReviews", getAllRating)

module.exports = router
