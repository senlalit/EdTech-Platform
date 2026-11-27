import React, { useEffect, useState } from "react"
import { useSelector } from "react-redux"
import { useParams, Link, useNavigate } from "react-router-dom"
import {
  FiChevronRight,
  FiCompass,
  FiZap,
  FiGrid,
  FiCode,
  FiCloud,
  FiCpu,
  FiBookOpen,
  FiAward,
} from "react-icons/fi"

import Footer from "../components/common/Footer"
import CourseCard from "../components/core/Catalog/Course_Card"
import CourseSlider from "../components/core/Catalog/Course_Slider"
import { apiConnector } from "../services/apiconnector"
import { categories } from "../services/apis"
import { getCatalogPageData } from "../services/operations/pageAndComponntDatas"
import Error from "./Error"

// Helper to choose an icon based on category name
const getCategoryIcon = (name = "") => {
  const lower = name.toLowerCase()
  if (lower.includes("web") || lower.includes("mern") || lower.includes("front") || lower.includes("full")) {
    return <FiCode className="text-yellow-50" />
  }
  if (lower.includes("cloud") || lower.includes("devops") || lower.includes("docker") || lower.includes("k8s")) {
    return <FiCloud className="text-cyan-400" />
  }
  if (lower.includes("python") || lower.includes("ai") || lower.includes("data") || lower.includes("machine")) {
    return <FiCpu className="text-caribbeangreen-200" />
  }
  return <FiBookOpen className="text-yellow-50" />
}

export default function Catalog() {
  const { loading: profileLoading } = useSelector((state) => state.profile)
  const { catalogName } = useParams()
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState(1) // 1: Most Popular, 2: New Releases
  const [catalogPageData, setCatalogPageData] = useState(null)
  const [selectedCategoryId, setSelectedCategoryId] = useState("")
  const [loading, setLoading] = useState(true)

  // Fetch all categories from API
  useEffect(() => {
    let isMounted = true
    ;(async () => {
      try {
        const res = await apiConnector("GET", categories.CATEGORIES_API)
        const cats = res?.data?.data || []
        if (isMounted) {
          if (catalogName && catalogName !== "all") {
            const matchedCat = cats.find(
              (ct) => ct.name.split(" ").join("-").toLowerCase() === catalogName.toLowerCase()
            )
            if (matchedCat) {
              setSelectedCategoryId(matchedCat._id)
            } else {
              setSelectedCategoryId("all")
            }
          } else {
            setSelectedCategoryId("all")
          }
        }
      } catch (error) {
        console.error("Could not fetch categories:", error)
      }
    })()

    return () => {
      isMounted = false
    }
  }, [catalogName])

  // Fetch catalog page data whenever selectedCategoryId changes
  useEffect(() => {
    let isMounted = true
    if (selectedCategoryId) {
      ;(async () => {
        setLoading(true)
        try {
          const res = await getCatalogPageData(selectedCategoryId)
          if (isMounted) {
            setCatalogPageData(res)
          }
        } catch (error) {
          console.error("Error fetching catalog page data:", error)
        }
        if (isMounted) setLoading(false)
      })()
    }
    return () => {
      isMounted = false
    }
  }, [selectedCategoryId])

  const handleCategorySelect = (cat) => {
    if (!cat || cat === "all") {
      setSelectedCategoryId("all")
      navigate("/catalog")
    } else {
      setSelectedCategoryId(cat._id)
      const slug = cat.name.split(" ").join("-").toLowerCase()
      navigate(`/catalog/${slug}`)
    }
  }

  if (profileLoading || loading || !catalogPageData) {
    return (
      <div className="grid min-h-[calc(100vh-4rem)] pt-16 place-items-center bg-richblack-900">
        <div className="spinner"></div>
      </div>
    )
  }

  if (!catalogPageData.success) {
    return <Error />
  }

  const allCategories = catalogPageData?.data?.allCategories || []
  const selectedCategory = catalogPageData?.data?.selectedCategory
  const mostSelling = catalogPageData?.data?.mostSellingCourses || []
  const isAllView = selectedCategoryId === "all" || !catalogName || catalogName === "all"

  // Calculate total published courses count across categories
  const totalCoursesCount = allCategories.reduce(
    (acc, cat) => acc + (cat?.courses?.length || 0),
    0
  )

  const categoryTitle = isAllView
    ? "All Engineering Categories"
    : selectedCategory?.name || "Catalog"

  const categoryDescription = isAllView
    ? "Explore our complete curriculum arranged category-by-category. From Web Architecture and Cloud DevOps to AI Engineering, select your learning path."
    : selectedCategory?.description || "Browse vetted high-impact courses for professional engineers."

  const selectedCourses = selectedCategory?.courses || []

  return (
    <div className="min-h-screen bg-richblack-900 text-richblack-25 pt-16">
      {/* Hero Section */}
      <div className="relative overflow-hidden border-b border-richblack-800 bg-gradient-to-b from-richblack-950 via-richblack-900 to-richblack-900 py-10 sm:py-12">
        {/* Ambient lighting glow */}
        <div className="pointer-events-none absolute -left-20 top-0 h-96 w-96 rounded-full bg-yellow-50/5 blur-3xl" />
        <div className="pointer-events-none absolute right-0 top-1/4 h-80 w-80 rounded-full bg-caribbeangreen-200/5 blur-3xl" />

        <div className="mx-auto flex w-11/12 max-w-[1440px] flex-col gap-4">
          {/* Breadcrumbs */}
          <nav className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-richblack-400">
            <Link to="/" className="hover:text-yellow-50 transition-colors">
              Home
            </Link>
            <FiChevronRight className="text-[10px]" />
            <Link to="/catalog" className="hover:text-yellow-50 transition-colors">
              Catalog
            </Link>
            {!isAllView && (
              <>
                <FiChevronRight className="text-[10px]" />
                <span className="text-yellow-50">{selectedCategory?.name}</span>
              </>
            )}
          </nav>

          {/* Badge */}
          <div className="flex items-center gap-3 mt-1">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-yellow-50/30 bg-yellow-50/10 px-3.5 py-1 text-xs font-bold text-yellow-50">
              <FiZap className="text-sm" /> Verified Curriculum Directory
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-caribbeangreen-200/30 bg-caribbeangreen-200/10 px-3 py-1 text-xs font-bold text-caribbeangreen-100">
              <FiAward className="text-sm" /> {totalCoursesCount} Active Courses
            </span>
          </div>

          {/* Heading & Subtitle */}
          <h1 className="text-3xl font-extrabold text-richblack-5 md:text-5xl tracking-tight">
            {categoryTitle}
          </h1>
          <p className="max-w-[820px] text-sm leading-relaxed text-richblack-300 md:text-base">
            {categoryDescription}
          </p>
        </div>
      </div>

      {/* Sticky Category Filter Pills Bar (Positioned right under fixed navbar top-16) */}
      <div className="sticky top-16 z-30 border-b border-richblack-800 bg-richblack-900/95 py-3.5 backdrop-blur-xl transition-all">
        <div className="mx-auto w-11/12 max-w-[1440px]">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* "All Categories" Pill */}
            <button
              type="button"
              onClick={() => handleCategorySelect("all")}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all duration-200 cursor-pointer ${
                isAllView
                  ? "bg-yellow-50 text-richblack-900 shadow-lg shadow-yellow-50/20 scale-105"
                  : "border border-richblack-700 bg-richblack-800/80 text-richblack-300 hover:border-richblack-600 hover:text-white"
              }`}
            >
              <FiGrid className="text-sm" />
              <span>All Tracks</span>
              <span
                className={`ml-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                  isAllView
                    ? "bg-richblack-900 text-yellow-50"
                    : "bg-richblack-700 text-richblack-200"
                }`}
              >
                {totalCoursesCount}
              </span>
            </button>

            {/* Individual Category Pills */}
            {allCategories.map((cat) => {
              const isSelected = !isAllView && selectedCategory?._id === cat._id
              const courseCount = cat?.courses?.length || 0

              return (
                <button
                  key={cat._id}
                  type="button"
                  onClick={() => handleCategorySelect(cat)}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? "bg-yellow-50 text-richblack-900 shadow-lg shadow-yellow-50/20 scale-105"
                      : "border border-richblack-700 bg-richblack-800/80 text-richblack-300 hover:border-richblack-600 hover:text-white"
                  }`}
                >
                  {getCategoryIcon(cat.name)}
                  <span>{cat.name}</span>
                  <span
                    className={`ml-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      isSelected
                        ? "bg-richblack-900 text-yellow-50"
                        : "bg-richblack-700 text-richblack-200"
                    }`}
                  >
                    {courseCount}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="mx-auto w-11/12 max-w-[1440px] py-10 space-y-16">

        {/* VIEW 1: SINGLE CATEGORY FOCUS */}
        {!isAllView && selectedCategory && (
          <section className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-richblack-800 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-lg">{getCategoryIcon(selectedCategory.name)}</span>
                  <h2 className="text-2xl font-bold text-richblack-5">
                    {selectedCategory.name} Track
                  </h2>
                  <span className="rounded-full border border-yellow-50/30 bg-yellow-50/10 px-2.5 py-0.5 text-xs font-bold text-yellow-50">
                    {selectedCourses.length} {selectedCourses.length === 1 ? "Course" : "Courses"}
                  </span>
                </div>
                <p className="text-xs text-richblack-400 mt-1">
                  {selectedCategory.description || "Courses vetted for production mastery"}
                </p>
              </div>

              {/* Tab Toggle */}
              <div className="flex items-center gap-2 rounded-xl border border-richblack-800 bg-richblack-800/80 p-1">
                <button
                  type="button"
                  className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-all ${
                    activeTab === 1
                      ? "bg-yellow-50 text-richblack-900 shadow-md shadow-yellow-50/20"
                      : "text-richblack-300 hover:text-white"
                  }`}
                  onClick={() => setActiveTab(1)}
                >
                  Most Popular
                </button>
                <button
                  type="button"
                  className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-all ${
                    activeTab === 2
                      ? "bg-yellow-50 text-richblack-900 shadow-md shadow-yellow-50/20"
                      : "text-richblack-300 hover:text-white"
                  }`}
                  onClick={() => setActiveTab(2)}
                >
                  New Releases
                </button>
              </div>
            </div>

            {/* Courses Display */}
            <div className="py-2">
              {selectedCourses.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-richblack-800 py-16 text-center">
                  <FiCompass className="text-4xl text-richblack-500 mb-2" />
                  <p className="text-base font-semibold text-richblack-300">
                    No courses published yet in {selectedCategory.name}.
                  </p>
                  <p className="text-xs text-richblack-500 mt-1">
                    Check back soon or explore other tracks below.
                  </p>
                </div>
              ) : (
                <CourseSlider Courses={selectedCourses} />
              )}
            </div>
          </section>
        )}

        {/* CATEGORY-WISE LISTING (Always lists categories organized category-by-category) */}
        <section className="space-y-12">
          <div className="border-b border-richblack-800 pb-4">
            <h2 className="text-2xl font-bold text-richblack-5">
              {isAllView
                ? "Courses Arranged by Category"
                : `Other Disciplines & Categories`}
            </h2>
            <p className="text-xs text-richblack-400 mt-1">
              Structured learning tracks categorized by specialty and production tooling
            </p>
          </div>

          {/* Loop over each category from allCategories */}
          <div className="space-y-16">
            {allCategories
              // If single category is focused, display the other categories here
              .filter((cat) => (isAllView ? true : cat._id !== selectedCategory?._id))
              .map((category) => {
                const categoryCourses = category?.courses || []

                return (
                  <div
                    key={category._id}
                    className="rounded-2xl border border-richblack-800 bg-richblack-800/30 p-6 sm:p-8 backdrop-blur-sm transition-all duration-300 hover:border-richblack-700"
                  >
                    {/* Category Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-richblack-800 pb-4 mb-6">
                      <div className="flex items-start sm:items-center gap-3">
                        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-richblack-700 bg-richblack-800 text-lg shadow-inner">
                          {getCategoryIcon(category.name)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-xl font-bold text-richblack-5">
                              {category.name}
                            </h3>
                            <span className="rounded-full border border-richblack-700 bg-richblack-800 px-2.5 py-0.5 text-[11px] font-bold text-richblack-300">
                              {categoryCourses.length}{" "}
                              {categoryCourses.length === 1 ? "Course" : "Courses"}
                            </span>
                          </div>
                          <p className="text-xs text-richblack-400 mt-1">
                            {category.description || "Core engineering and mastery curriculum"}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCategorySelect(category)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-yellow-50 hover:text-yellow-100 transition-colors"
                      >
                        <span>View All in {category.name}</span>
                        <FiChevronRight />
                      </button>
                    </div>

                    {/* Category Course Cards Grid */}
                    {categoryCourses.length === 0 ? (
                      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-richblack-800/80 py-10 text-center">
                        <FiCompass className="text-3xl text-richblack-600 mb-1" />
                        <p className="text-sm font-medium text-richblack-400">
                          Courses for {category.name} are currently in authoring.
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {categoryCourses.map((course) => (
                          <CourseCard
                            key={course._id}
                            course={course}
                            Height="h-[180px]"
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
          </div>
        </section>

        {/* Section: Trending & Most Enrolled Courses across entire academy */}
        {mostSelling && mostSelling.length > 0 && (
          <section className="space-y-6 pt-4">
            <div className="border-b border-richblack-800 pb-4">
              <div className="flex items-center gap-2">
                <FiZap className="text-yellow-50 text-lg" />
                <h2 className="text-2xl font-bold text-richblack-5">
                  Frequently Enrolled & Trending
                </h2>
              </div>
              <p className="text-xs text-richblack-400 mt-1">
                Highest-rated accelerators trusted by thousands of learners
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {mostSelling.slice(0, 4).map((course, i) => (
                <CourseCard course={course} key={course._id || i} Height="h-[200px]" />
              ))}
            </div>
          </section>
        )}
      </div>

      <Footer />
    </div>
  )
}
