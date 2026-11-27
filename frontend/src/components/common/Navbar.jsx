import React, { useEffect, useState, useRef, useCallback } from "react"
import { AiOutlineMenu, AiOutlineClose, AiOutlineShoppingCart } from "react-icons/ai"
import { BsChevronDown } from "react-icons/bs"
import { FiSearch, FiX, FiBookOpen, FiArrowRight, FiLoader } from "react-icons/fi"
import { useSelector } from "react-redux"
import { Link, matchPath, useLocation, useNavigate } from "react-router-dom"

import logo from "../../assets/Logo/Logo-Full-Light.png"
import { NavbarLinks } from "../../data/navbar-links"
import { apiConnector } from "../../services/apiconnector"
import { categories } from "../../services/apis"
import { getAllCourses } from "../../services/operations/courseDetailsAPI"
import { ACCOUNT_TYPE } from "../../utils/constants"
import ProfileDropdown from "../core/Auth/ProfileDropDown"

function Navbar() {
  const { token } = useSelector((state) => state.auth)
  const { user } = useSelector((state) => state.profile)
  const { totalItems } = useSelector((state) => state.cart)
  const location = useLocation()
  const navigate = useNavigate()

  const [subLinks, setSubLinks] = useState([])
  const [loading, setLoading] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Debounced search states
  const [searchQuery, setSearchQuery] = useState("")
  const [debouncedQuery, setDebouncedQuery] = useState("")
  const [searchResults, setSearchResults] = useState([])
  const [matchingCategories, setMatchingCategories] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [allCourses, setAllCourses] = useState([])
  const [coursesLoaded, setCoursesLoaded] = useState(false)

  const searchContainerRef = useRef(null)
  const searchInputRef = useRef(null)
  const mobileSearchRef = useRef(null)

  // Fetch Categories on mount
  useEffect(() => {
    ;(async () => {
      setLoading(true)
      try {
        const res = await apiConnector("GET", categories.CATEGORIES_API)
        setSubLinks(res?.data?.data || [])
      } catch (error) {
        console.log("Could not fetch Categories.", error)
      }
      setLoading(false)
    })()
  }, [])

  // Lazy-load all courses for fast client search on first interaction
  const loadSearchCourses = useCallback(async () => {
    if (!coursesLoaded) {
      try {
        const courses = await getAllCourses()
        if (Array.isArray(courses)) {
          setAllCourses(courses)
          setCoursesLoaded(true)
        }
      } catch (error) {
        console.error("Failed to load courses for search:", error)
      }
    }
  }, [coursesLoaded])

  // Debouncing logic: 300ms delay after typing stops
  useEffect(() => {
    if (!searchQuery.trim()) {
      setDebouncedQuery("")
      setSearchResults([])
      setMatchingCategories([])
      setIsSearching(false)
      return
    }

    setIsSearching(true)
    const timeoutId = setTimeout(() => {
      setDebouncedQuery(searchQuery.trim())
    }, 300)

    return () => clearTimeout(timeoutId)
  }, [searchQuery])

  // Execute search when debouncedQuery updates
  useEffect(() => {
    if (!debouncedQuery) {
      setSearchResults([])
      setMatchingCategories([])
      setIsSearching(false)
      return
    }

    const q = debouncedQuery.toLowerCase()

    // Match courses
    const matchedCourses = allCourses.filter((course) => {
      const nameMatch = course.courseName?.toLowerCase().includes(q)
      const descMatch = course.courseDescription?.toLowerCase().includes(q)
      const catName =
        typeof course.category === "object"
          ? course.category?.name
          : course.category
      const catMatch = catName?.toLowerCase().includes(q)
      const instructorName = `${course.instructor?.firstName || ""} ${course.instructor?.lastName || ""}`.toLowerCase()
      const instructorMatch = instructorName.includes(q)
      const tags = Array.isArray(course.tag)
        ? course.tag
        : typeof course.tag === "string"
        ? [course.tag]
        : []
      const tagMatch = tags.some((t) => t.toLowerCase().includes(q))

      return nameMatch || descMatch || catMatch || instructorMatch || tagMatch
    })

    // Match categories
    const matchedCategoriesList = subLinks.filter((cat) => {
      return (
        cat.name?.toLowerCase().includes(q) ||
        cat.description?.toLowerCase().includes(q)
      )
    })

    setSearchResults(matchedCourses)
    setMatchingCategories(matchedCategoriesList)
    setIsSearching(false)
  }, [debouncedQuery, allCourses, subLinks])

  // Handle outside click & Keyboard shortcuts (Cmd+K / Ctrl+K and Escape)
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target) &&
        (!mobileSearchRef.current || !mobileSearchRef.current.contains(e.target))
      ) {
        setSearchOpen(false)
      }
    }

    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        searchInputRef.current?.focus()
        setSearchOpen(true)
        loadSearchCourses()
      }
      if (e.key === "Escape") {
        setSearchOpen(false)
        searchInputRef.current?.blur()
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    window.addEventListener("keydown", handleKeyDown)

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [loadSearchCourses])

  const handleSelectCourse = (courseId) => {
    navigate(`/courses/${courseId}`)
    setSearchOpen(false)
    setSearchQuery("")
    setMobileMenuOpen(false)
  }

  const handleSelectCategory = (categoryName) => {
    navigate(`/catalog/${categoryName.split(" ").join("-").toLowerCase()}`)
    setSearchOpen(false)
    setSearchQuery("")
    setMobileMenuOpen(false)
  }

  const matchRoute = (route) => {
    return matchPath({ path: route }, location.pathname)
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 w-full border-b border-richblack-700 bg-richblack-900 transition-all duration-200 shadow-lg shadow-black/40">
      <div className="mx-auto flex h-16 w-11/12 max-w-[1440px] items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <img
            src={logo}
            alt="StudyNotion Logo"
            width={150}
            height={32}
            loading="lazy"
            className="object-contain"
          />
        </Link>

        {/* Desktop Navigation links */}
        <nav className="hidden lg:flex items-center gap-x-7">
          {NavbarLinks.map((link, index) => (
            <div key={index}>
              {link.title === "Catalog" ? (
                <div className="group relative flex cursor-pointer items-center gap-1.5 text-sm font-medium text-richblack-200 transition-colors hover:text-white">
                  <span>{link.title}</span>
                  <BsChevronDown className="text-xs transition-transform duration-200 group-hover:rotate-180" />

                  {/* Solid Opaque Dropdown Menu */}
                  <div className="invisible absolute left-1/2 top-full z-[1000] flex w-[280px] -translate-x-1/2 translate-y-3 flex-col rounded-2xl border border-richblack-700 bg-richblack-800 p-3 text-richblack-100 opacity-0 shadow-2xl shadow-black/90 transition-all duration-200 group-hover:visible group-hover:translate-y-2 group-hover:opacity-100">
                    <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-richblack-400">
                      Explore Specializations
                    </div>

                    {loading ? (
                      <p className="py-4 text-center text-xs text-richblack-300">
                        Loading tracks...
                      </p>
                    ) : subLinks.length > 0 ? (
                      <div className="flex flex-col gap-1 max-h-64 overflow-y-auto">
                        {subLinks.map((subLink, i) => (
                          <Link
                            to={`/catalog/${subLink.name
                              .split(" ")
                              .join("-")
                              .toLowerCase()}`}
                            key={i}
                            className="rounded-lg px-3 py-2 text-xs font-medium text-richblack-200 transition-colors hover:bg-richblack-700 hover:text-yellow-50"
                          >
                            {subLink.name}
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <p className="py-3 text-center text-xs text-richblack-400">
                        No courses available
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <Link to={link?.path}>
                  <p
                    className={`relative text-sm font-medium transition-colors ${
                      matchRoute(link?.path)
                        ? "text-yellow-50 font-semibold after:absolute after:-bottom-[21px] after:left-0 after:right-0 after:h-[2px] after:bg-yellow-50"
                        : "text-richblack-200 hover:text-white"
                    }`}
                  >
                    {link.title}
                  </p>
                </Link>
              )}
            </div>
          ))}
        </nav>

        {/* Global Debounced Search Bar (Desktop) */}
        <div ref={searchContainerRef} className="hidden md:flex items-center relative w-56 lg:w-72">
          {isSearching ? (
            <FiLoader className="absolute left-3 text-yellow-50 text-sm animate-spin" />
          ) : (
            <FiSearch className="absolute left-3 text-richblack-400 text-sm pointer-events-none" />
          )}

          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onFocus={() => {
              setSearchOpen(true)
              loadSearchCourses()
            }}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setSearchOpen(true)
              loadSearchCourses()
            }}
            placeholder="Search courses, skills..."
            className="w-full rounded-xl border border-richblack-700 bg-richblack-800 pl-9 pr-14 py-1.5 text-xs text-richblack-100 placeholder:text-richblack-400 focus:border-yellow-50 focus:outline-none focus:ring-1 focus:ring-yellow-50/20 transition-all"
          />

          {searchQuery ? (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("")
                setSearchOpen(false)
              }}
              className="absolute right-2.5 flex h-4 w-4 items-center justify-center rounded-full bg-richblack-700 text-[10px] text-richblack-300 hover:bg-richblack-600 hover:text-white"
              title="Clear search"
            >
              <FiX />
            </button>
          ) : (
            <kbd className="absolute right-2.5 rounded border border-richblack-600 bg-richblack-700 px-1.5 py-0.5 text-[10px] font-semibold text-richblack-300 pointer-events-none">
              ⌘K
            </kbd>
          )}

          {/* Solid Opaque Live Search Results Dropdown */}
          {searchOpen && searchQuery.trim().length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-2 z-[1000] w-80 lg:w-96 rounded-2xl border border-richblack-700 bg-richblack-800 p-3 text-richblack-100 shadow-2xl shadow-black/90 transition-all max-h-[420px] overflow-y-auto">
              {isSearching ? (
                <div className="flex items-center justify-center gap-2 py-6 text-xs text-richblack-400">
                  <FiLoader className="animate-spin text-yellow-50 text-base" />
                  <span>Searching courses...</span>
                </div>
              ) : searchResults.length === 0 && matchingCategories.length === 0 ? (
                <div className="py-6 text-center">
                  <p className="text-xs font-semibold text-richblack-200">
                    No results found for &quot;{debouncedQuery || searchQuery}&quot;
                  </p>
                  <p className="mt-1 text-[11px] text-richblack-400">
                    Try searching by course name, topic, or instructor (e.g. Next.js, Kubernetes, Python)
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Matching Categories */}
                  {matchingCategories.length > 0 && (
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-richblack-400 px-2 block mb-1">
                        Categories & Specializations
                      </span>
                      <div className="flex flex-wrap gap-1.5 p-1">
                        {matchingCategories.map((cat) => (
                          <button
                            key={cat._id}
                            type="button"
                            onClick={() => handleSelectCategory(cat.name)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-richblack-700/80 px-2.5 py-1 text-xs font-medium text-yellow-50 hover:bg-richblack-700 hover:text-yellow-100 transition-colors"
                          >
                            <FiBookOpen className="text-[10px]" />
                            <span>{cat.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Matching Courses */}
                  {searchResults.length > 0 && (
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-richblack-400 px-2 block mb-1">
                        Courses ({searchResults.length})
                      </span>
                      <div className="flex flex-col gap-1">
                        {searchResults.slice(0, 5).map((course) => (
                          <div
                            key={course._id}
                            onClick={() => handleSelectCourse(course._id)}
                            className="group flex items-center gap-3 rounded-xl p-2 transition-all hover:bg-richblack-700/80 cursor-pointer"
                          >
                            <img
                              src={
                                course.thumbnail ||
                                "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80"
                              }
                              alt={course.courseName}
                              className="h-10 w-12 rounded-lg object-cover bg-richblack-700 shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <h4 className="text-xs font-semibold text-richblack-5 group-hover:text-yellow-50 truncate transition-colors">
                                {course.courseName}
                              </h4>
                              <div className="flex items-center gap-2 text-[10px] text-richblack-400">
                                <span className="text-yellow-50 font-bold">
                                  ₹{Number(course.price || 0).toLocaleString("en-IN")}
                                </span>
                                <span>•</span>
                                <span className="truncate">
                                  {typeof course.category === "object"
                                    ? course.category?.name
                                    : "Development"}
                                </span>
                              </div>
                            </div>
                            <FiArrowRight className="text-xs text-richblack-500 group-hover:text-yellow-50 group-hover:translate-x-0.5 transition-all shrink-0" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Auth / Cart / Actions */}
        <div className="flex items-center gap-x-4">
          {/* Cart Icon (Students Only) */}
          {user && user?.accountType !== ACCOUNT_TYPE.INSTRUCTOR && (
            <Link
              to="/dashboard/cart"
              className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-richblack-700 bg-richblack-800/80 text-richblack-200 transition-colors hover:border-richblack-600 hover:text-white"
            >
              <AiOutlineShoppingCart className="text-lg" />
              {totalItems > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-caribbeangreen-200 text-[10px] font-bold text-richblack-900 shadow-sm animate-pulse">
                  {totalItems}
                </span>
              )}
            </Link>
          )}

          {/* Guest Auth Buttons */}
          {token === null && (
            <div className="flex items-center gap-x-2.5">
              <Link to="/login">
                <button
                  type="button"
                  className="rounded-xl border border-richblack-700 bg-richblack-800 px-4 py-2 text-xs font-semibold text-richblack-100 transition-colors hover:bg-richblack-700 hover:text-white"
                >
                  Log in
                </button>
              </Link>
              <Link to="/signup">
                <button
                  type="button"
                  className="rounded-xl bg-yellow-50 px-4 py-2 text-xs font-bold text-richblack-900 shadow-[0_0_12px_rgba(255,214,10,0.3)] transition-all hover:bg-yellow-100 hover:shadow-[0_0_16px_rgba(255,214,10,0.45)] active:scale-95"
                >
                  Sign up
                </button>
              </Link>
            </div>
          )}

          {/* Profile Dropdown for Logged In User */}
          {token !== null && <ProfileDropdown />}

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-richblack-700 bg-richblack-800 text-richblack-200 lg:hidden"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? (
              <AiOutlineClose className="text-xl text-yellow-50" />
            ) : (
              <AiOutlineMenu className="text-xl" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-b border-richblack-700 bg-richblack-900/98 px-6 py-6 lg:hidden backdrop-blur-2xl">
          {/* Mobile Search */}
          <div ref={mobileSearchRef} className="mb-5 relative">
            <div className="flex items-center relative">
              {isSearching ? (
                <FiLoader className="absolute left-3 text-yellow-50 text-sm animate-spin" />
              ) : (
                <FiSearch className="absolute left-3 text-richblack-400 text-sm pointer-events-none" />
              )}
              <input
                type="text"
                value={searchQuery}
                onFocus={() => {
                  setSearchOpen(true)
                  loadSearchCourses()
                }}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setSearchOpen(true)
                  loadSearchCourses()
                }}
                placeholder="Search courses, skills..."
                className="w-full rounded-xl border border-richblack-700/80 bg-richblack-800/80 pl-9 pr-8 py-2 text-xs text-richblack-100 placeholder:text-richblack-400 focus:border-yellow-50 focus:outline-none transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 text-richblack-400 hover:text-white text-xs"
                >
                  <FiX />
                </button>
              )}
            </div>

            {/* Mobile Search Results */}
            {searchOpen && searchQuery.trim().length > 0 && (
              <div className="mt-2 rounded-xl border border-richblack-700 bg-richblack-800 p-3 shadow-xl max-h-60 overflow-y-auto">
                {isSearching ? (
                  <p className="text-center text-xs text-richblack-400 py-3">
                    Searching...
                  </p>
                ) : searchResults.length === 0 && matchingCategories.length === 0 ? (
                  <p className="text-center text-xs text-richblack-400 py-3">
                    No results found
                  </p>
                ) : (
                  <div className="space-y-2">
                    {matchingCategories.map((cat) => (
                      <button
                        key={cat._id}
                        type="button"
                        onClick={() => handleSelectCategory(cat.name)}
                        className="block w-full text-left rounded-lg p-1.5 text-xs font-semibold text-yellow-50 hover:bg-richblack-700"
                      >
                        Specialization: {cat.name}
                      </button>
                    ))}
                    {searchResults.map((course) => (
                      <div
                        key={course._id}
                        onClick={() => handleSelectCourse(course._id)}
                        className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-richblack-700 cursor-pointer text-xs text-richblack-100"
                      >
                        <span className="truncate flex-1 font-medium">{course.courseName}</span>
                        <span className="text-yellow-50 font-bold shrink-0">₹{Number(course.price || 0)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <nav className="flex flex-col gap-4">
            {NavbarLinks.map((link, index) => (
              <div key={index}>
                {link.title === "Catalog" ? (
                  <div className="flex flex-col gap-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-richblack-400">
                      Catalog Topics
                    </p>
                    <div className="flex flex-wrap gap-1.5 pl-2">
                      {subLinks.map((subLink, i) => (
                        <Link
                          key={i}
                          to={`/catalog/${subLink.name
                            .split(" ")
                            .join("-")
                            .toLowerCase()}`}
                          onClick={() => setMobileMenuOpen(false)}
                          className="rounded-lg bg-richblack-800 px-3 py-1.5 text-xs text-richblack-200 hover:text-yellow-50"
                        >
                          {subLink.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : (
                  <Link
                    to={link?.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block py-1 text-sm font-semibold ${
                      matchRoute(link?.path)
                        ? "text-yellow-50"
                        : "text-richblack-200"
                    }`}
                  >
                    {link.title}
                  </Link>
                )}
              </div>
            ))}
          </nav>
        </div>
      )}
    </header>
  )
}

export default Navbar
