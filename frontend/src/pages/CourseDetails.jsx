import React, { useEffect, useState } from "react"
import { BiInfoCircle } from "react-icons/bi"
import { HiOutlineGlobeAlt } from "react-icons/hi"
import { FiCheckCircle } from "react-icons/fi"
import { toast } from "react-hot-toast"
import ReactMarkdown from "react-markdown"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate, useParams, Link } from "react-router-dom"

import ConfirmationModal from "../components/common/ConfirmationModal"
import Footer from "../components/common/Footer"
import RatingStars from "../components/common/RatingStars"
import CourseAccordionBar from "../components/core/Course/CourseAccordionBar"
import CourseDetailsCard from "../components/core/Course/CourseDetailsCard"
import { formatDate } from "../services/formatDate"
import { fetchCourseDetails } from "../services/operations/courseDetailsAPI"
import { BuyCourse } from "../services/operations/studentFeaturesAPI"
import GetAvgRating from "../utils/avgRating"
import Error from "./Error"

function CourseDetails() {
  const { user } = useSelector((state) => state.profile)
  const { token } = useSelector((state) => state.auth)
  const { loading } = useSelector((state) => state.profile)
  const { paymentLoading } = useSelector((state) => state.course)

  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { courseId } = useParams()

  const [response, setResponse] = useState(null)
  const [confirmationModal, setConfirmationModal] = useState(null)
  const [avgReviewCount, setAvgReviewCount] = useState(0)
  const [isActive, setIsActive] = useState([])
  const [totalNoOfLectures, setTotalNoOfLectures] = useState(0)

  useEffect(() => {
    let isMounted = true

    const loadCourseDetails = async () => {
      try {
        const res = await fetchCourseDetails(courseId)
        if (isMounted) {
          setResponse(res)
        }
      } catch (error) {
        console.error("Could not fetch Course Details:", error)
        if (isMounted) {
          setResponse({ success: false })
        }
      }
    }

    loadCourseDetails()

    return () => {
      isMounted = false
    }
  }, [courseId])

  const courseDetails = response?.data?.courseDetails

  useEffect(() => {
    const ratings = courseDetails?.ratingAndReviews ?? []
    const count = GetAvgRating(ratings)
    setAvgReviewCount(count || 0)
  }, [courseDetails])

  useEffect(() => {
    const courseContent = courseDetails?.courseContent ?? []
    const lectures = courseContent.reduce((total, section) => {
      return total + (section?.subSection?.length ?? 0)
    }, 0)
    setTotalNoOfLectures(lectures)
  }, [courseDetails])

  if (loading || !response) {
    return (
      <div className="grid min-h-[calc(100vh-3.5rem)] place-items-center bg-richblack-900">
        <div className="spinner" />
      </div>
    )
  }

  if (!response.success || !courseDetails) {
    return <Error />
  }

  const {
    courseName,
    courseDescription,
    whatYouWillLearn,
    courseContent = [],
    ratingAndReviews = [],
    instructor,
    studentsEnroled = [],
    createdAt,
  } = courseDetails

  const safeInstructor = instructor ?? {}
  const firstName = safeInstructor.firstName ?? ""
  const lastName = safeInstructor.lastName ?? ""
  const instructorName = `${firstName} ${lastName}`.trim() || "Instructor"

  const studentsList = Array.isArray(courseDetails?.studentsEnrolled)
    ? courseDetails.studentsEnrolled
    : Array.isArray(courseDetails?.studentsEnroled)
    ? courseDetails.studentsEnroled
    : []

  const isEnrolled =
    Boolean(user?._id) &&
    (studentsList.some(
      (student) => String(student?._id ?? student) === String(user._id)
    ) ||
      (Array.isArray(user?.courses) &&
        user.courses.some(
          (c) => String(c?._id ?? c) === String(courseId)
        )))

  const handleBuyCourse = () => {
    if (isEnrolled) {
      toast.success("You have already purchased this course! Opening classroom...")
      navigate(`/view-course/${courseId}`)
      return
    }

    if (token) {
      BuyCourse(token, [courseId], user, navigate, dispatch)
      return
    }

    setConfirmationModal({
      text1: "You are not logged in!",
      text2: "Please login to purchase this course.",
      btn1Text: "Login",
      btn2Text: "Cancel",
      btn1Handler: () => navigate("/login"),
      btn2Handler: () => setConfirmationModal(null),
    })
  }

  if (paymentLoading) {
    return (
      <div className="grid min-h-[calc(100vh-3.5rem)] place-items-center bg-richblack-900">
        <div className="spinner" />
      </div>
    )
  }

  return (
    <div className="w-full bg-richblack-900 text-richblack-5 font-inter pt-16">
      {/* ========================================================= */}
      {/* HERO SECTION                                              */}
      {/* ========================================================= */}
      <div className="relative w-full border-b border-richblack-700/80 bg-richblack-850/90 py-12 backdrop-blur-md">
        <div className="mx-auto w-11/12 max-w-[1400px]">
          {/* Breadcrumb Path */}
          <div className="mb-6 flex items-center gap-2 text-xs font-semibold text-richblack-400">
            <Link to="/" className="hover:text-yellow-50 transition-colors">Home</Link>
            <span>/</span>
            <Link to="/catalog/web-development" className="hover:text-yellow-50 transition-colors">Catalog</Link>
            <span>/</span>
            <span className="text-yellow-50 truncate max-w-[240px] sm:max-w-md">{courseName}</span>
          </div>

          {/* Already Purchased Alert Banner */}
          {isEnrolled && (
            <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-caribbeangreen-200/50 bg-caribbeangreen-200/10 p-4 sm:p-5 text-caribbeangreen-100 backdrop-blur-md shadow-lg">
              <div className="flex items-center gap-3">
                <FiCheckCircle className="text-2xl shrink-0" />
                <div>
                  <p className="font-extrabold text-sm sm:text-base text-caribbeangreen-100">
                    You have already purchased this course!
                  </p>
                  <p className="text-xs text-richblack-200 mt-0.5">
                    You have full lifetime enrollment. Resume your lectures or view course materials anytime in the classroom.
                  </p>
                </div>
              </div>
              <button
                onClick={() => navigate(`/view-course/${courseId}`)}
                className="shrink-0 rounded-xl bg-caribbeangreen-200 px-5 py-2.5 text-xs font-bold text-richblack-900 shadow-md hover:bg-caribbeangreen-100 transition-all"
              >
                Go To Classroom
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-start">
            {/* Left Content (8 Cols) */}
            <div className="lg:col-span-8 flex flex-col gap-4">
              <span className="w-fit rounded-full bg-caribbeangreen-900/40 px-3 py-1 text-xs font-bold uppercase tracking-wider text-caribbeangreen-100 ring-1 ring-caribbeangreen-200/30">
                Advanced Curriculum
              </span>

              <h1 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight">
                {courseName}
              </h1>

              <p className="text-sm sm:text-base leading-relaxed text-richblack-200 max-w-2xl">
                {courseDescription}
              </p>

              {/* Social Proof & Metrics */}
              <div className="flex flex-wrap items-center gap-3 pt-2 text-sm">
                <span className="font-bold text-yellow-50 text-base">{avgReviewCount}</span>
                <RatingStars Review_Count={avgReviewCount} Star_Size={20} />
                <span className="text-richblack-400">
                  ({ratingAndReviews?.length ?? 0} ratings)
                </span>
                <span className="text-richblack-600">•</span>
                <span className="text-richblack-200 font-medium">
                  {studentsEnroled?.length ?? 0} students enrolled
                </span>
              </div>

              {/* Instructor Credit & Meta */}
              <div className="flex flex-wrap items-center gap-4 text-xs text-richblack-300 pt-2 border-t border-richblack-700/60 mt-2">
                <span>Created by <strong className="text-white">{instructorName}</strong></span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <BiInfoCircle /> Last updated {formatDate(createdAt)}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <HiOutlineGlobeAlt /> English [Auto-CC]
                </span>
              </div>

              {/* Mobile View: Floating Card Embed */}
              <div className="block lg:hidden mt-6">
                <CourseDetailsCard
                  course={courseDetails}
                  setConfirmationModal={setConfirmationModal}
                  handleBuyCourse={handleBuyCourse}
                />
              </div>
            </div>

            {/* Right Column: Desktop Sticky Purchase Module (4 Cols) */}
            <div className="hidden lg:block lg:col-span-4 sticky top-24 z-20">
              <CourseDetailsCard
                course={courseDetails}
                setConfirmationModal={setConfirmationModal}
                handleBuyCourse={handleBuyCourse}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* DETAILED CONTENT & CURRICULUM SYLLABUS                    */}
      {/* ========================================================= */}
      <div className="mx-auto w-11/12 max-w-[1400px] py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-8 space-y-12">
            {/* What You'll Learn Box */}
            <div className="rounded-2xl border border-richblack-700 bg-richblack-800/80 p-8 shadow-xl backdrop-blur-md">
              <h2 className="text-2xl font-bold text-white mb-4">
                What you'll architect in this course
              </h2>
              <div className="text-sm leading-relaxed text-richblack-200">
                <ReactMarkdown>{whatYouWillLearn ?? ""}</ReactMarkdown>
              </div>
            </div>

            {/* Course Content / Accordion */}
            <div className="rounded-2xl border border-richblack-700 bg-richblack-800/80 p-6 sm:p-8 shadow-xl backdrop-blur-md">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-richblack-700/60 pb-4">
                <div>
                  <h2 className="text-2xl font-bold text-white">Curriculum Syllabus</h2>
                  <p className="mt-1 text-xs text-richblack-400">
                    {courseContent?.length ?? 0} section(s) • {totalNoOfLectures} lecture(s) • {response.data?.totalDuration ?? "Self-Paced"}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsActive([])}
                  className="rounded-lg border border-richblack-600 bg-richblack-700 px-3 py-1.5 text-xs font-semibold text-yellow-50 hover:bg-richblack-600 transition-colors"
                >
                  Collapse All Sections
                </button>
              </div>

              {/* Accordion List */}
              <div className="space-y-3">
                {courseContent?.map((section, index) => (
                  <CourseAccordionBar
                    course={section}
                    key={section?._id ?? index}
                    isActive={isActive}
                    handleActive={(id) =>
                      setIsActive((previous) =>
                        previous.includes(id)
                          ? previous.filter((item) => item !== id)
                          : [...previous, id]
                      )
                    }
                  />
                ))}
              </div>
            </div>

            {/* Author / Instructor Card */}
            <div className="rounded-2xl border border-richblack-700 bg-richblack-800/80 p-6 sm:p-8 shadow-xl backdrop-blur-md">
              <h3 className="text-xs font-bold uppercase tracking-wider text-caribbeangreen-100 mb-4">
                Lead Instructor
              </h3>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                <img
                  src={
                    safeInstructor.image ||
                    `https://api.dicebear.com/5.x/initials/svg?seed=${encodeURIComponent(instructorName)}`
                  }
                  alt="Author"
                  className="h-16 w-16 rounded-full object-cover ring-2 ring-richblack-600 shadow-md"
                />
                <div className="space-y-1">
                  <h4 className="text-lg font-bold text-white">{instructorName}</h4>
                  <p className="text-xs text-richblack-300 leading-relaxed">
                    {safeInstructor.additionalDetails?.about || "Senior software engineer and systems architect passionate about real-world developer education."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <Footer />

      {confirmationModal && (
        <ConfirmationModal modalData={confirmationModal} />
      )}
    </div>
  )
}

export default CourseDetails
