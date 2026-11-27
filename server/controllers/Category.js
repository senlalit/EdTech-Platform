
const mongoose = require("mongoose")
const Category = require("../models/Category")

function getRandomInt(max) {
  return Math.floor(Math.random() * max)
}

exports.createCategory = async (req, res) => {
  try {
    const { name, description } = req.body

    if (!name || !description) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      })
    }

    const categoryDetails = await Category.create({
      name,
      description,
    })

    return res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: categoryDetails,
    })
  } catch (error) {
    console.error("CREATE CATEGORY ERROR:", error)

    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

exports.showAllCategories = async (req, res) => {
  try {
    const allCategories = await Category.find()

    return res.status(200).json({
      success: true,
      data: allCategories,
    })
  } catch (error) {
    console.error("SHOW ALL CATEGORIES ERROR:", error)

    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

exports.categoryPageDetails = async (req, res) => {
  try {
    const { categoryId } = req.body

    const allCategories = await Category.find()
      .populate({
        path: "courses",
        match: { status: "Published" },
        populate: [
          { path: "instructor" },
          { path: "ratingAndReviews" },
          { path: "category" },
        ],
      })
      .exec()

    let selectedCategory = null

    if (categoryId && categoryId !== "all" && mongoose.Types.ObjectId.isValid(categoryId)) {
      selectedCategory = await Category.findById(categoryId)
        .populate({
          path: "courses",
          match: { status: "Published" },
          populate: [
            { path: "instructor" },
            { path: "ratingAndReviews" },
            { path: "category" },
          ],
        })
        .exec()
    }

    if (!selectedCategory && allCategories.length > 0) {
      selectedCategory =
        allCategories.find((cat) => cat.courses && cat.courses.length > 0) ||
        allCategories[0]
    }

    const categoriesExceptSelected = allCategories.filter(
      (cat) => String(cat._id) !== String(selectedCategory?._id)
    )

    let differentCategory = null
    if (categoriesExceptSelected.length > 0) {
      const candidates = categoriesExceptSelected.filter(
        (cat) => cat.courses && cat.courses.length > 0
      )
      if (candidates.length > 0) {
        differentCategory = candidates[getRandomInt(candidates.length)]
      } else {
        differentCategory =
          categoriesExceptSelected[getRandomInt(categoriesExceptSelected.length)]
      }
    }

    const allCourses = allCategories.flatMap(
      (category) => category.courses || []
    )

    const mostSellingCourses = allCourses
      .sort((a, b) => (b.sold || 0) - (a.sold || 0))
      .slice(0, 10)

    return res.status(200).json({
      success: true,
      data: {
        selectedCategory,
        differentCategory,
        mostSellingCourses,
        allCategories,
      },
    })
  } catch (error) {
    console.error("CATEGORY PAGE DETAILS ERROR:", error)

    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    })
  }
}
