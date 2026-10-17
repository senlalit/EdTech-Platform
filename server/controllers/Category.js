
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

    if (!categoryId) {
      return res.status(400).json({
        success: false,
        message: "Category ID is required",
      })
    }

    const selectedCategory = await Category.findById(categoryId)
      .populate({
        path: "courses",
        match: { status: "Published" },
        populate: {
          path: "ratingAndReviews",
        },
      })
      .exec()

    if (!selectedCategory) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      })
    }

    if (selectedCategory.courses.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No published courses found for this category",
      })
    }

    const categoriesExceptSelected = await Category.find({
      _id: { $ne: categoryId },
    })

    let differentCategory = null

    if (categoriesExceptSelected.length > 0) {
      const randomIndex = getRandomInt(
        categoriesExceptSelected.length
      )

      const randomCategory = categoriesExceptSelected[randomIndex]

      differentCategory = await Category.findById(randomCategory._id)
        .populate({
          path: "courses",
          match: { status: "Published" },
        })
        .exec()
    }

    const allCategories = await Category.find()
      .populate({
        path: "courses",
        match: { status: "Published" },
      })
      .exec()

    const allCourses = allCategories.flatMap(
      (category) => category.courses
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
