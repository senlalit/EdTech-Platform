// Import the required modules
const express = require("express")
const router = express.Router()

// Course Controllers
const {
  createCourse,
  getAllCourses,
  getCourseDetails,
  getFullCourseDetails,
  editCourse,
  getInstructorCourses,
  deleteCourse,
} = require("../controllers/Course")

// Category Controllers 
const {
  showAllCategories,
  createCategory,
  categoryPageDetails,
} = require("../controllers/Category") 

// Section Controllers
const {
  createSection,
  updateSection,
  deleteSection,
} = require("../controllers/Section") 

// Sub-Section Controllers
const {
  createSubSection,
  updateSubSection,
  deleteSubSection,
} = require("../controllers/Subsection")

// Rating Controllers
const {
  createRating,
  getAverageRating,
  getAllRating,
} = require("../controllers/RatingAndReview")

// Middlewares
const {
  auth,
  isInstructor,
  isStudent,
  isAdmin,
} = require("../middlewares/auth") 

// Course Routes
router.post("/createCourse", auth, isInstructor, createCourse) 
router.post("/editCourse", auth, isInstructor, editCourse) 

router.get("/getAllCourses", getAllCourses)
router.post("/getCourseDetails", getCourseDetails)

router.get(
  "/getInstructorCourses",
  auth,
  isInstructor,
  getInstructorCourses
)

router.post(
  "/getFullCourseDetails",
  auth,
  isInstructor,
  getFullCourseDetails
)

router.delete(
  "/deleteCourse",
  auth,
  isInstructor,
  deleteCourse
)

// Section Routes
router.post("/addSection", auth, isInstructor, createSection)
router.post("/updateSection", auth, isInstructor, updateSection)
router.post("/deleteSection", auth, isInstructor, deleteSection)

// Sub-Section Routes
router.post("/addSubSection", auth, isInstructor, createSubSection)
router.post("/updateSubSection", auth, isInstructor, updateSubSection)
router.post("/deleteSubSection", auth, isInstructor, deleteSubSection)

// Category Routes 
router.post("/createCategory", auth, isAdmin, createCategory) 
router.get("/showAllCategories", showAllCategories) 
router.post("/getCategoryPageDetails", categoryPageDetails) 

// Rating and Review Routes 
router.post("/createRating", auth, isStudent, createRating) 
router.get("/getAverageRating", getAverageRating) 
router.get("/getReviews", getAllRating) 

module.exports = router 
