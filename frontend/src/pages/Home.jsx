import React, { useState, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import {
  FiArrowRight,
  FiPlay,
  FiStar,
  FiCopy,
  FiCheck,
  FiZap,
  FiTrendingUp,
  FiAward,
  FiCode,
  FiTerminal,
  FiBookOpen,
} from "react-icons/fi"

import Footer from "../components/common/Footer"
import ReviewSlider from "../components/common/ReviewSlider"
import { getAllCourses, fetchCourseCategories } from "../services/operations/courseDetailsAPI"
import { apiConnector } from "../services/apiconnector"
import { ratingsEndpoints } from "../services/apis"

export default function Home() {
  const navigate = useNavigate()
  const [copied, setCopied] = useState(false)
  const [activeTab, setActiveTab] = useState("main.jsx")
  const [activeTrack, setActiveTrack] = useState("all")
  const [courses, setCourses] = useState([])
  const [categoriesList, setCategoriesList] = useState([])
  const [reviewsList, setReviewsList] = useState([])
  const [loadingCourses, setLoadingCourses] = useState(true)

  useEffect(() => {
    let isMounted = true
    const fetchHomeCourses = async () => {
      try {
        setLoadingCourses(true)
        const [coursesData, categoriesData, reviewsRes] = await Promise.allSettled([
          getAllCourses(),
          fetchCourseCategories(),
          apiConnector("GET", ratingsEndpoints.REVIEWS_DETAILS_API),
        ])

        if (isMounted) {
          if (coursesData.status === "fulfilled") {
            setCourses(Array.isArray(coursesData.value) ? coursesData.value : [])
          }
          if (categoriesData.status === "fulfilled") {
            setCategoriesList(Array.isArray(categoriesData.value) ? categoriesData.value : [])
          }
          if (reviewsRes.status === "fulfilled" && reviewsRes.value?.data?.success) {
            setReviewsList(reviewsRes.value.data.data || [])
          }
        }
      } catch (err) {
        console.error("Failed to fetch home courses or reviews:", err)
      } finally {
        if (isMounted) {
          setLoadingCourses(false)
        }
      }
    }

    fetchHomeCourses()
    return () => {
      isMounted = false
    }
  }, [])

  const copyCodeSnippet = () => {
    const code = `import { StudyNotionAI } from "@studynotion/core";
import { useLearnerProfile } from "@studynotion/telemetry";

export default function CareerAccelerator() {
  const learner = useLearnerProfile({
    targetTrack: "Distributed Systems Architecture",
    velocityTarget: "10x"
  });

  return (
    <MentorAI
      learner={learner}
      activeModules={["Go Microservices", "eBPF Observability"]}
      status="REALTIME_EVALUATED"
    />
  );
}`
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const filterTabs = [
    { id: "all", label: "All Tracks" },
    ...categoriesList.map((cat) => ({
      id: cat._id,
      label: cat.name,
    })),
  ]

  const selectedCategory =
    activeTrack !== "all"
      ? categoriesList.find((c) => c._id === activeTrack)
      : null

  const catalogTargetUrl = selectedCategory
    ? `/catalog/${selectedCategory.name.split(" ").join("-").toLowerCase()}`
    : "/catalog"

  const catalogTargetLabel = selectedCategory
    ? `Explore All ${selectedCategory.name} Courses in Catalog`
    : "Explore Full Catalog & All Courses"

  const filteredCourses =
    activeTrack === "all"
      ? courses
      : courses.filter((c) => {
          const catId = typeof c.category === "object" ? c.category?._id : c.category
          return (
            catId === activeTrack ||
            (c.category?.name && c.category.name.toLowerCase() === activeTrack.toLowerCase())
          )
        })

  // Display only top 3 courses on the home page as requested
  const displayedCourses = filteredCourses.slice(0, 3)

  return (
    <div className="flex w-full flex-col bg-richblack-900 text-richblack-5 font-inter">
      {/* ========================================================= */}
      {/* SECTION 1: HERO VIEWPORT                                  */}
      {/* ========================================================= */}
      <section className="relative w-full overflow-hidden pt-28 pb-20 sm:pt-36 sm:pb-28">
        {/* Ambient Luminous Photon Glow Traces */}
        <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-[450px] w-[800px] rounded-full bg-caribbeangreen-500/10 blur-[140px]" />
        <div className="pointer-events-none absolute top-1/3 right-0 h-[380px] w-[380px] rounded-full bg-yellow-50/5 blur-[150px]" />

        <div className="relative z-10 mx-auto flex w-11/12 max-w-[1400px] flex-col items-center text-center">
          {/* Pill Badge */}
          <Link
            to="/signup"
            className="group inline-flex items-center gap-2 rounded-full border border-richblack-700 bg-richblack-800/80 px-4 py-1.5 shadow-lg backdrop-blur-md transition-all hover:border-yellow-50/40 hover:bg-richblack-800"
          >
            <span className="h-2 w-2 rounded-full bg-caribbeangreen-100 animate-pulse" />
            <span className="text-xs font-semibold text-richblack-100">
              Become an Instructor
            </span>
            <FiArrowRight className="text-xs text-caribbeangreen-100 transition-transform group-hover:translate-x-1" />
          </Link>

          {/* High-Impact Headline */}
          <h1 className="mt-8 max-w-4xl text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.15]">
            Empower Your Future with{" "}
            <span className="bg-gradient-to-r from-[#1FA2FF] via-[#12D8FA] to-[#A6FFCB] bg-clip-text text-transparent">
              Coding Skills
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mt-6 max-w-2xl text-base sm:text-lg leading-relaxed text-richblack-300">
            With our online coding courses, you can learn at your own pace, from anywhere in the world, and get access to a wealth of resources, including hands-on projects, quizzes, and personalized feedback from instructors.
          </p>

          {/* CTA Action Controls */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/catalog/web-development"
              className="inline-flex items-center gap-2 rounded-xl bg-yellow-50 px-8 py-3.5 text-sm font-bold text-richblack-900 shadow-[0_0_20px_rgba(255,214,10,0.3)] transition-all hover:bg-yellow-100 hover:shadow-[0_0_26px_rgba(255,214,10,0.45)] active:scale-95"
            >
              <span>Explore Courses</span>
              <FiArrowRight className="text-base" />
            </Link>

            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-xl border border-richblack-700 bg-richblack-800/90 px-8 py-3.5 text-sm font-semibold text-white shadow-md backdrop-blur-sm transition-colors hover:bg-richblack-700 active:scale-95"
            >
              <FiPlay className="text-caribbeangreen-100" />
              <span>Book a Live Demo</span>
            </Link>
          </div>

          {/* Trust Metrics Validation Strip */}
          <div className="mt-14 flex flex-wrap items-center justify-center gap-6 pt-6 border-t border-richblack-800/80 sm:gap-10">
            <div className="flex items-center gap-2">
              <div className="flex text-yellow-50">
                {[...Array(5)].map((_, i) => (
                  <FiStar key={i} className="fill-yellow-50 text-sm" />
                ))}
              </div>
              <span className="text-xs font-bold text-white">4.9/5 Rating</span>
              <span className="text-xs text-richblack-400">(38,000+ Reviews)</span>
            </div>

            <div className="hidden md:block h-4 w-px bg-richblack-700" />

            <p className="text-xs text-richblack-300">
              Trusted by{" "}
              <span className="font-semibold text-white">50,000+ engineers</span>{" "}
              from Google, Amazon, Microsoft, and Meta
            </p>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* SECTION 2: LIVE CODE TERMINAL & TELEMETRY COMPILER        */}
      {/* ========================================================= */}
      <section className="relative w-full py-16 bg-richblack-900/60">
        <div className="mx-auto w-11/12 max-w-[1400px]">
          {/* Section Micro-Header */}
          <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-caribbeangreen-100">
                <FiTerminal />
                <span>Runtime Verification Layer</span>
              </div>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-white">
                Interactive System Playground
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-caribbeangreen-200/30 bg-caribbeangreen-900/20 px-3 py-1 text-xs font-semibold text-caribbeangreen-100">
                <span className="h-2 w-2 rounded-full bg-caribbeangreen-100 animate-ping" />
                Cloud Kernel v4.18 Active
              </span>
            </div>
          </div>

          {/* Dual Pane Terminal Chassis */}
          <div className="w-full overflow-hidden rounded-2xl border border-richblack-700 bg-richblack-900 shadow-2xl">
            {/* Top Tab Bar */}
            <div className="flex items-center justify-between border-b border-richblack-700/80 bg-richblack-800/90 px-4 py-3">
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-pink-700/80 inline-block mr-1" />
                <span className="h-3 w-3 rounded-full bg-yellow-50/80 inline-block mr-1" />
                <span className="h-3 w-3 rounded-full bg-caribbeangreen-100/80 inline-block mr-3" />

                <button
                  type="button"
                  onClick={() => setActiveTab("main.jsx")}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium transition-all ${
                    activeTab === "main.jsx"
                      ? "bg-richblack-700 text-yellow-50"
                      : "text-richblack-300 hover:bg-richblack-750 hover:text-white"
                  }`}
                >
                  <FiCode className="text-caribbeangreen-100" />
                  main.jsx
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("styles.css")}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium transition-all ${
                    activeTab === "styles.css"
                      ? "bg-richblack-700 text-yellow-50"
                      : "text-richblack-300 hover:bg-richblack-750 hover:text-white"
                  }`}
                >
                  styles.css
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("database.ts")}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium transition-all ${
                    activeTab === "database.ts"
                      ? "bg-richblack-700 text-yellow-50"
                      : "text-richblack-300 hover:bg-richblack-750 hover:text-white"
                  }`}
                >
                  database.ts
                </button>
              </div>

              <div className="flex items-center gap-4">
                <span className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-caribbeangreen-100">
                  <FiCheck />
                  Ready to Execute
                </span>
                <button
                  type="button"
                  onClick={copyCodeSnippet}
                  className="flex items-center gap-1 rounded-lg border border-richblack-600 bg-richblack-700 px-3 py-1 text-xs text-richblack-200 transition-colors hover:text-white"
                >
                  {copied ? <FiCheck className="text-caribbeangreen-100" /> : <FiCopy />}
                  <span>{copied ? "Copied!" : "Copy"}</span>
                </button>
              </div>
            </div>

            {/* Editor & Live Output Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[380px]">
              {/* Left Pane: Code Editor */}
              <div className="lg:col-span-7 flex bg-richblack-900 p-5 font-mono text-xs overflow-x-auto leading-relaxed border-b lg:border-b-0 lg:border-r border-richblack-700/80">
                {/* Line Numbers */}
                <div className="select-none pr-4 text-right text-richblack-600 space-y-1">
                  {[...Array(14)].map((_, i) => (
                    <div key={i}>{String(i + 1).padStart(2, "0")}</div>
                  ))}
                </div>

                {/* Code Body */}
                <div className="flex-1 space-y-1 text-richblack-100">
                  <p className="text-richblack-500 italic">{"// StudyNotion Hyper-Threaded Runtime"}</p>
                  <p>
                    <span className="text-yellow-50 font-bold">import</span>{" "}
                    &#123; StudyNotionAI &#125;{" "}
                    <span className="text-yellow-50 font-bold">from</span>{" "}
                    <span className="text-caribbeangreen-100">"@studynotion/core"</span>;
                  </p>
                  <p>
                    <span className="text-yellow-50 font-bold">import</span>{" "}
                    &#123; useLearnerProfile &#125;{" "}
                    <span className="text-yellow-50 font-bold">from</span>{" "}
                    <span className="text-caribbeangreen-100">"@studynotion/telemetry"</span>;
                  </p>
                  <p className="h-3" />
                  <p>
                    <span className="text-yellow-50 font-bold">export default function</span>{" "}
                    <span className="text-blue-200 font-bold">CareerAccelerator</span>() &#123;
                  </p>
                  <p className="pl-4">
                    <span className="text-yellow-50 font-bold">const</span> learner ={" "}
                    <span className="text-blue-100">useLearnerProfile</span>(&#123;
                  </p>
                  <p className="pl-8">
                    id: <span className="text-caribbeangreen-100">"usr_99482x"</span>,
                  </p>
                  <p className="pl-8">
                    targetTrack:{" "}
                    <span className="text-caribbeangreen-100">"Distributed Systems Architecture"</span>,
                  </p>
                  <p className="pl-8">
                    velocityTarget: <span className="text-yellow-50">"10x"</span>
                  </p>
                  <p className="pl-4">&#125;);</p>
                  <p className="h-3" />
                  <p className="pl-4">
                    <span className="text-yellow-50 font-bold">return</span> (
                  </p>
                  <p className="pl-8">
                    &lt;<span className="text-blue-200 font-bold">MentorAI</span> learner=&#123;learner&#125; speed=<span className="text-yellow-50">"10x"</span> ready=&#123;<span className="text-caribbeangreen-100">true</span>&#125; /&gt;
                  </p>
                  <p className="pl-4">);</p>
                  <p>&#125;</p>
                </div>
              </div>

              {/* Right Pane: Live Execution Telemetry */}
              <div className="lg:col-span-5 flex flex-col justify-between bg-richblack-850 p-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between rounded-xl bg-richblack-800 p-3 border border-richblack-700/60">
                    <div className="flex items-center gap-2">
                      <FiZap className="text-yellow-50 text-base" />
                      <span className="text-xs font-bold text-white">
                        Compiled in 12ms
                      </span>
                    </div>
                    <span className="rounded-full bg-caribbeangreen-900/30 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-caribbeangreen-100 ring-1 ring-caribbeangreen-200/30">
                      Level 4 Node
                    </span>
                  </div>

                  {/* Component Objective Card */}
                  <div className="rounded-xl border border-richblack-700/60 bg-richblack-800/80 p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-richblack-400">
                        Target Objective
                      </span>
                      <span className="flex h-2 w-2 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-caribbeangreen-100 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-caribbeangreen-100" />
                      </span>
                    </div>
                    <h4 className="text-base font-semibold text-white">
                      Distributed Systems & Concurrency
                    </h4>
                    <p className="text-xs leading-relaxed text-richblack-300">
                      Worker threads synchronizing in stateful consensus with zero memory overhead.
                    </p>
                    <div className="space-y-1.5 pt-2">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-richblack-300">Cluster Sync Status</span>
                        <span className="text-caribbeangreen-100">94% Calibrated</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-richblack-700 overflow-hidden">
                        <div className="h-full w-[94%] rounded-full bg-caribbeangreen-100 transition-all duration-1000 shadow-[0_0_8px_rgba(6,214,160,0.5)]" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footnote Shell Command */}
                <div className="mt-6 flex items-center justify-between rounded-lg bg-richblack-900 px-3 py-2 text-xs font-mono text-richblack-400 border border-richblack-700/60">
                  <div className="flex items-center gap-2">
                    <span className="text-caribbeangreen-100">$</span>
                    <span className="text-richblack-200">notion-cli deploy --target=production</span>
                  </div>
                  <span className="text-caribbeangreen-100 font-bold">200 OK</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* SECTION 3: CURATED CATALOG & TRENDING TRACKS              */}
      {/* ========================================================= */}
      <section className="w-full py-20 bg-richblack-900" id="courses">
        <div className="mx-auto w-11/12 max-w-[1400px]">
          {/* Section Title */}
          <div className="mx-auto max-w-3xl text-center mb-10">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
              Unlock the <span className="text-yellow-50">Power of Code</span>
            </h2>
            <p className="mt-3 text-sm sm:text-base text-richblack-300">
              Learn to build anything you can imagine with industry-curated curriculum developed by engineers from premier tech institutions.
            </p>
          </div>

          {/* Dynamic Filter Pills from Database Categories */}
          <div className="mb-12 flex flex-wrap items-center justify-center gap-2">
            {filterTabs.map((track) => (
              <button
                key={track.id}
                type="button"
                onClick={() => setActiveTrack(track.id)}
                className={`rounded-full px-5 py-2 text-xs font-semibold transition-all ${
                  activeTrack === track.id
                    ? "bg-yellow-50 text-richblack-900 shadow-[0_0_12px_rgba(255,214,10,0.3)] font-bold"
                    : "border border-richblack-700 bg-richblack-800 text-richblack-300 hover:border-richblack-600 hover:text-white"
                }`}
              >
                {track.label}
              </button>
            ))}
          </div>

          {/* Real Course Cards Grid from Database */}
          {loadingCourses ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((skeleton) => (
                <div
                  key={skeleton}
                  className="animate-pulse overflow-hidden rounded-2xl border border-richblack-700 bg-richblack-800/80 p-5 space-y-4"
                >
                  <div className="h-48 w-full rounded-xl bg-richblack-700/60" />
                  <div className="h-4 w-1/3 rounded bg-richblack-700/60" />
                  <div className="h-6 w-3/4 rounded bg-richblack-700/60" />
                  <div className="h-10 w-full rounded bg-richblack-700/60" />
                  <div className="h-8 w-full rounded bg-richblack-700/60 pt-4" />
                </div>
              ))}
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-richblack-700 bg-richblack-800/40 p-8 text-center backdrop-blur-md">
              <FiBookOpen className="text-3xl text-yellow-50 mb-3" />
              <h3 className="text-lg font-bold text-white mb-1">
                No published courses in this track yet
              </h3>
              <p className="text-xs text-richblack-300 max-w-md mb-4">
                We are actively curating new modules. Switch to &quot;All Tracks&quot; or explore our full catalog.
              </p>
              <button
                type="button"
                onClick={() => setActiveTrack("all")}
                className="rounded-xl bg-yellow-50 px-5 py-2 text-xs font-bold text-richblack-900 hover:bg-yellow-100 transition-colors shadow-md"
              >
                Show All Tracks
              </button>
            </div>
          ) : (
            <div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {displayedCourses.map((course) => {
                  const categoryName =
                    typeof course.category === "object"
                      ? course.category?.name
                      : "Development"

                  const totalLectures =
                    course.courseContent?.reduce(
                      (acc, sec) => acc + (sec.subSection?.length || 0),
                      0
                    ) || 0

                  const tags = Array.isArray(course.tag)
                    ? course.tag
                    : typeof course.tag === "string"
                    ? course.tag.split(",").map((t) => t.trim()).filter(Boolean)
                    : []

                  const instructorName = course.instructor
                    ? `${course.instructor.firstName || ""} ${course.instructor.lastName || ""}`.trim()
                    : "StudyNotion Faculty"

                  const ratings = Array.isArray(course.ratingAndReviews)
                    ? course.ratingAndReviews
                    : []

                  const avgRating =
                    ratings.length > 0
                      ? (
                          ratings.reduce(
                            (sum, r) => sum + (Number(r?.rating) || 0),
                            0
                          ) / ratings.length
                        ).toFixed(1)
                      : "5.0"

                  const thumbnailImg =
                    course.thumbnail ||
                    "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80"

                  return (
                    <div
                      key={course._id}
                      onClick={() => navigate(`/courses/${course._id}`)}
                      className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-richblack-700 bg-richblack-800/90 shadow-xl transition-all duration-300 hover:-translate-y-1.5 hover:border-richblack-500 hover:shadow-2xl cursor-pointer"
                    >
                      <div>
                        {/* Thumbnail Banner */}
                        <div className="relative h-48 w-full overflow-hidden bg-richblack-700">
                          <img
                            src={thumbnailImg}
                            alt={course.courseName}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <span className="absolute top-3 left-3 rounded-md px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider shadow-sm bg-yellow-50 text-richblack-900">
                            {categoryName}
                          </span>
                          <div className="absolute bottom-3 right-3 rounded-lg bg-richblack-900/85 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                            {totalLectures > 0 ? `${totalLectures} Lectures` : "Self-Paced"}
                          </div>
                        </div>

                        {/* Body Content */}
                        <div className="p-6">
                          {/* Tech Chips */}
                          <div className="mb-3 flex flex-wrap items-center gap-1.5">
                            {tags.slice(0, 3).map((tag, i) => (
                              <span
                                key={i}
                                className="rounded-md bg-richblack-700 px-2 py-0.5 text-[10px] font-semibold text-caribbeangreen-100"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>

                          <h3 className="text-lg font-bold text-white transition-colors group-hover:text-yellow-50 leading-snug line-clamp-1">
                            {course.courseName}
                          </h3>

                          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-richblack-300">
                            {course.courseDescription || "Master in-demand skills with production-ready code exercises."}
                          </p>

                          <div className="mt-5 flex items-center justify-between border-t border-richblack-700/60 pt-4 text-xs">
                            <span className="font-medium text-richblack-200 truncate max-w-[160px]">
                              {instructorName}
                            </span>
                            <div className="flex items-center gap-1 font-bold text-yellow-50">
                              <FiStar className="fill-yellow-50" />
                              <span>{avgRating}</span>
                              <span className="font-normal text-richblack-400">
                                ({ratings.length > 0 ? `${ratings.length} reviews` : "New"})
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Footer Price & Enroll CTA */}
                      <div className="border-t border-richblack-700/60 bg-richblack-900/40 p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-[10px] uppercase tracking-wider text-richblack-400 block">
                              Tuition
                            </span>
                            <div className="flex items-baseline gap-2">
                              <span className="text-xl font-bold text-yellow-50">
                                ₹{Number(course.price || 0).toLocaleString("en-IN")}
                              </span>
                              <span className="text-xs text-richblack-400 line-through">
                                ₹{Math.round(Number(course.price || 0) * 1.5).toLocaleString("en-IN")}
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              navigate(`/courses/${course._id}`)
                            }}
                            className="rounded-xl bg-yellow-50 px-5 py-2 text-xs font-bold text-richblack-900 transition-all hover:bg-yellow-100 shadow-[0_0_12px_rgba(255,214,10,0.25)] active:scale-95"
                          >
                            Enroll Now
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Arrow Button to Catalog Section for this Category */}
              <div className="mt-12 flex justify-center">
                <Link
                  to={catalogTargetUrl}
                  className="group inline-flex items-center gap-3 rounded-2xl border border-richblack-700 bg-richblack-800/90 px-8 py-3.5 text-sm font-bold text-yellow-50 shadow-lg backdrop-blur-md transition-all duration-300 hover:border-yellow-50/50 hover:bg-richblack-800 hover:shadow-[0_0_20px_rgba(255,214,10,0.2)] active:scale-95"
                >
                  <span>{catalogTargetLabel}</span>
                  <FiArrowRight className="text-base transition-transform duration-300 group-hover:translate-x-1.5 text-caribbeangreen-100" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ========================================================= */}
      {/* SECTION 4: PROGRESS ROADMAP & VALUE PROPOSITION           */}
      {/* ========================================================= */}
      <section className="w-full py-20 bg-richblack-850">
        <div className="mx-auto w-11/12 max-w-[1400px]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: 4 Milestone Steps */}
            <div className="lg:col-span-6 space-y-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-yellow-50">
                  The Notion Methodology
                </span>
                <h2 className="mt-1 text-3xl sm:text-4xl font-extrabold text-white leading-tight">
                  Get the Skills You Need for a Job That is in Demand
                </h2>
              </div>

              <div className="relative pl-8 space-y-8">
                {/* Vertical Connected Gradient Line */}
                <div className="absolute left-3.5 top-3 bottom-3 w-0.5 bg-gradient-to-b from-caribbeangreen-100 via-yellow-50 to-richblack-700" />

                {[
                  {
                    step: "1",
                    title: "Engineering Leadership",
                    desc: "Fully committed to advancing your career into staff, principal, and tech-lead tier trajectories.",
                  },
                  {
                    step: "2",
                    title: "Rigorous Responsibility",
                    desc: "Students will always be our top priority with 24/7 code feedback and active mentor review cycles.",
                  },
                  {
                    step: "3",
                    title: "Architectural Flexibility",
                    desc: "The ability to switch tech paradigms seamlessly between distributed backends and browser runtimes.",
                  },
                  {
                    step: "4",
                    title: "Solve Real Problems",
                    desc: "Don't memorize trivia. Code your way to high-concurrency solutions with production datasets.",
                  },
                ].map((item, idx) => (
                  <div key={idx} className="relative flex items-start gap-4 group">
                    <span className="absolute -left-8 top-0.5 flex h-7 w-7 items-center justify-center rounded-full border-2 border-caribbeangreen-100 bg-richblack-900 text-xs font-bold text-caribbeangreen-100 shadow-md">
                      {item.step}
                    </span>
                    <div>
                      <h4 className="text-base font-bold text-white transition-colors group-hover:text-yellow-50">
                        {item.title}
                      </h4>
                      <p className="mt-1 text-xs sm:text-sm text-richblack-300 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Visual Banner & Overlapping Stats */}
            <div className="lg:col-span-6 relative">
              <div className="relative overflow-hidden rounded-2xl border border-richblack-700 bg-richblack-800 shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1531482615713-2afd69097998?w=900&auto=format&fit=crop&q=80"
                  alt="Collaborative tech learning"
                  className="h-[460px] w-full object-cover"
                />

                {/* Overlapping Dual Stat Box */}
                <div className="absolute bottom-6 left-6 right-6 flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-richblack-700/80 bg-richblack-900/90 p-6 backdrop-blur-xl shadow-2xl">
                  <div className="flex items-center gap-4">
                    <span className="text-4xl sm:text-5xl font-extrabold text-caribbeangreen-100">
                      10
                    </span>
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-white block">
                        Years Experience
                      </span>
                      <span className="text-xs text-richblack-400">
                        Pioneering Tech Education
                      </span>
                    </div>
                  </div>

                  <div className="hidden sm:block h-10 w-px bg-richblack-700" />

                  <div className="flex items-center gap-4">
                    <span className="text-4xl sm:text-5xl font-extrabold text-yellow-50">
                      250+
                    </span>
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-white block">
                        Specialized Tracks
                      </span>
                      <span className="text-xs text-richblack-400">
                        From Kernel to Cloud
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* SECTION 5: INSTRUCTOR RECRUITMENT SPLIT BANNER             */}
      {/* ========================================================= */}
      <section className="w-full py-20 bg-richblack-900" id="instructor">
        <div className="mx-auto w-11/12 max-w-[1400px]">
          <div className="overflow-hidden rounded-3xl border border-richblack-700 bg-richblack-850 p-8 sm:p-12 shadow-2xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              {/* Left Column */}
              <div className="lg:col-span-7 space-y-5">
                <span className="text-xs font-bold uppercase tracking-widest text-caribbeangreen-100">
                  Global Faculty Network
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
                  Become an{" "}
                  <span className="bg-gradient-to-r from-[#1FA2FF] to-[#A6FFCB] bg-clip-text text-transparent">
                    Instructor
                  </span>
                </h2>
                <p className="max-w-xl text-sm sm:text-base leading-relaxed text-richblack-300">
                  Instructors from around the world teach millions of developers on StudyNotion. We provide the tools, studio grants, and curriculum sandboxes to teach what you love.
                </p>
                <div className="pt-2">
                  <Link
                    to="/signup"
                    className="inline-flex items-center gap-2 rounded-xl bg-yellow-50 px-8 py-3.5 text-sm font-bold text-richblack-900 shadow-[0_0_16px_rgba(255,214,10,0.3)] transition-all hover:bg-yellow-100 hover:shadow-[0_0_24px_rgba(255,214,10,0.45)] active:scale-95"
                  >
                    <span>Start Teaching Today</span>
                    <FiArrowRight className="text-base" />
                  </Link>
                </div>
              </div>

              {/* Right Column: Earnings Teaser Card */}
              <div className="lg:col-span-5 rounded-2xl border border-richblack-700/80 bg-richblack-900/90 p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs uppercase tracking-wider text-richblack-400 block">
                      Monthly Faculty Yield
                    </span>
                    <span className="text-2xl sm:text-3xl font-bold text-caribbeangreen-100">
                      $14,850.00
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-caribbeangreen-900/30 px-3 py-1 text-xs font-bold text-caribbeangreen-100 ring-1 ring-caribbeangreen-200/30">
                    <FiTrendingUp /> +32.4%
                  </span>
                </div>

                {/* Sparkline Bar Chart Visual */}
                <div className="pt-3">
                  <div className="flex items-end justify-between h-24 gap-2 px-1">
                    {[40, 55, 45, 70, 60, 85, 100].map((h, i) => (
                      <div
                        key={i}
                        style={{ height: `${h}%` }}
                        className={`w-full rounded-t transition-all ${
                          i === 6
                            ? "bg-yellow-50 shadow-[0_0_12px_rgba(255,214,10,0.5)]"
                            : "bg-richblack-700 hover:bg-caribbeangreen-100/40"
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex justify-between text-[11px] font-mono text-richblack-400 mt-2.5 px-1">
                    <span>OCT</span>
                    <span>NOV</span>
                    <span>DEC</span>
                    <span>JAN</span>
                    <span>FEB</span>
                    <span>MAR</span>
                    <span className="text-yellow-50 font-bold">APR</span>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-xl bg-richblack-800 p-3 text-xs border border-richblack-700/60">
                  <span className="text-richblack-300">Instructor Evaluation Index</span>
                  <span className="text-caribbeangreen-100 font-bold flex items-center gap-1">
                    <FiAward /> 99.4% CSAT
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* SECTION 6: REVIEWS FROM OTHER LEARNERS                     */}
      {/* ========================================================= */}
      <section className="w-full py-20 bg-richblack-850">
        <div className="mx-auto w-11/12 max-w-[1400px]">
          <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-caribbeangreen-100">
                Verified Student Feedback
              </span>
              <h2 className="mt-1 text-3xl sm:text-4xl font-extrabold text-white">
                Reviews from Enrolled Students
              </h2>
            </div>
            <p className="text-sm text-richblack-300 max-w-md">
              Real feedback from students actively advancing their engineering careers through StudyNotion courses.
            </p>
          </div>

          {/* Student Reviews Grid from Database */}
          {reviewsList.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              {reviewsList.slice(0, 3).map((review, i) => {
                const fullName =
                  `${review.user?.firstName || ""} ${review.user?.lastName || ""}`.trim() ||
                  "Verified Student"
                const initials =
                  (review.user?.firstName?.[0] || "S") +
                  (review.user?.lastName?.[0] || "")
                const courseName =
                  typeof review.course === "object"
                    ? review.course?.courseName
                    : review.course || "Specialized Course Track"
                const ratingNum = Number(review.rating || 5)

                return (
                  <div
                    key={review._id || i}
                    className="flex flex-col justify-between rounded-2xl border border-richblack-700 bg-richblack-800/90 p-6 shadow-lg backdrop-blur-md transition-all hover:border-richblack-600 hover:shadow-xl"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex text-yellow-50">
                          {[...Array(5)].map((_, idx) => (
                            <FiStar
                              key={idx}
                              className={`text-sm ${
                                idx < Math.round(ratingNum)
                                  ? "fill-yellow-50 text-yellow-50"
                                  : "text-richblack-600"
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-xs font-bold text-yellow-50">
                          {ratingNum.toFixed(1)} / 5.0
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm italic leading-relaxed text-richblack-100 line-clamp-4">
                        &quot;{review.review}&quot;
                      </p>
                    </div>

                    <div className="mt-6 flex items-center gap-3 pt-4 border-t border-richblack-700/60">
                      {review.user?.image ? (
                        <img
                          src={review.user.image}
                          alt={fullName}
                          className="h-10 w-10 rounded-full object-cover ring-1 ring-richblack-600"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-richblack-700 text-xs font-bold text-yellow-50 ring-1 ring-richblack-600">
                          {initials.toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <h5 className="text-sm font-bold text-white truncate">
                          {fullName}
                        </h5>
                        <p className="text-[11px] text-richblack-400 truncate">
                          Student • {courseName}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : null}

          {/* Dynamic Review Slider from database */}
          <div className="mt-12">
            <h3 className="mb-6 text-center text-xl font-bold text-white">
              Latest Live Feedback from All Courses
            </h3>
            <ReviewSlider />
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  )
}
