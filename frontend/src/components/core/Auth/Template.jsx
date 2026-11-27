import React from "react"
import { useSelector } from "react-redux"
import { Link } from "react-router-dom"
import { FiCheckCircle, FiShield, FiStar } from "react-icons/fi"

import loginImg from "../../../assets/Images/login.webp"
import signupImg from "../../../assets/Images/signup.webp"
import LoginForm from "./LoginForm"
import SignupForm from "./SignupForm"

function Template({ title, description1, description2, image, formType }) {
  const { loading } = useSelector((state) => state.auth)
  const isLogin = formType === "login"

  return (
    <div className="relative min-h-[calc(100vh-4rem)] w-full overflow-hidden bg-richblack-900 pt-24 sm:pt-28 pb-16 px-4 flex flex-col justify-start lg:justify-center items-center">
      {/* Ambient background glows */}
      <div className="pointer-events-none absolute left-1/4 top-1/4 h-96 w-96 rounded-full bg-yellow-50/5 blur-3xl" />
      <div className="pointer-events-none absolute right-1/4 bottom-1/4 h-96 w-96 rounded-full bg-caribbeangreen-100/5 blur-3xl" />

      {loading ? (
        <div className="grid min-h-[50vh] place-items-center">
          <div className="spinner"></div>
        </div>
      ) : (
        <div className="mx-auto flex w-full max-w-6xl flex-col-reverse items-center justify-between gap-12 lg:flex-row my-auto">
          {/* Left Column: Form Card */}
          <div className="w-full max-w-[500px] rounded-3xl border border-richblack-800 bg-richblack-800/40 p-6 sm:p-10 backdrop-blur-md shadow-2xl">
            {/* Header / Tabs */}
            <div className="mb-6 flex items-center justify-between border-b border-richblack-800 pb-4">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-yellow-50/20 bg-yellow-50/10 px-3 py-1 text-xs font-bold text-yellow-50">
                <FiShield className="text-xs" /> StudyNotion Auth
              </span>
              <div className="flex rounded-xl bg-richblack-900 p-1 border border-richblack-800 text-xs font-semibold">
                <Link
                  to="/login"
                  className={`rounded-lg px-3 py-1 transition-all ${
                    isLogin
                      ? "bg-yellow-50 text-richblack-900 shadow-sm"
                      : "text-richblack-300 hover:text-white"
                  }`}
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className={`rounded-lg px-3 py-1 transition-all ${
                    !isLogin
                      ? "bg-yellow-50 text-richblack-900 shadow-sm"
                      : "text-richblack-300 hover:text-white"
                  }`}
                >
                  Sign Up
                </Link>
              </div>
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-black text-richblack-5 tracking-tight">
                {title}
              </h1>
              <p className="text-sm leading-relaxed text-richblack-300">
                <span>{description1}</span>{" "}
                <span className="font-semibold text-yellow-50">
                  {description2}
                </span>
              </p>
            </div>

            <div className="mt-6">
              {formType === "signup" ? <SignupForm /> : <LoginForm />}
            </div>
          </div>

          {/* Right Column: Hero Visual Artwork */}
          <div className="relative w-full max-w-[500px]">
            {/* Main image container */}
            <div className="relative mx-auto w-11/12 max-w-[450px]">
              {/* Hero Image */}
              <img
                src={image || (formType === "login" ? loginImg : signupImg)}
                alt="Students learning"
                width={558}
                height={504}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.onerror = null
                  e.currentTarget.src = formType === "login" ? signupImg : loginImg
                }}
                className="relative z-10 w-full h-auto rounded-2xl border border-richblack-700/80 object-cover shadow-2xl transition-transform duration-500 hover:scale-[1.02]"
              />

              {/* Floating trust badge 1: Top Left */}
              <div className="absolute -top-2 -left-6 z-20 flex items-center gap-3 rounded-2xl border border-richblack-700 bg-richblack-900/90 px-4 py-2.5 backdrop-blur-md shadow-xl">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-yellow-50/10 text-yellow-50 text-base">
                  <FiStar />
                </span>
                <div>
                  <p className="text-xs font-bold text-richblack-5">4.9 / 5.0 Rating</p>
                  <p className="text-[10px] text-richblack-400">12,000+ Reviews</p>
                </div>
              </div>

              {/* Floating trust badge 2: Bottom Right */}
              <div className="absolute -bottom-6 -right-4 z-20 flex items-center gap-3 rounded-2xl border border-richblack-700 bg-richblack-900/90 px-4 py-2.5 backdrop-blur-md shadow-xl">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-caribbeangreen-200/10 text-caribbeangreen-100 text-base">
                  <FiCheckCircle />
                </span>
                <div>
                  <p className="text-xs font-bold text-richblack-5">50k+ Engineers</p>
                  <p className="text-[10px] text-caribbeangreen-100 font-semibold">Active in Top Companies</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Template
