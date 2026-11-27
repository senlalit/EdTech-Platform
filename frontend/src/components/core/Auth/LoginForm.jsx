import { useState } from "react"
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai"
import { FiMail, FiLock, FiArrowRight } from "react-icons/fi"
import { useDispatch } from "react-redux"
import { Link, useNavigate } from "react-router-dom"

import { login } from "../../../services/operations/authApi"

function LoginForm() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  })

  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const { email, password } = formData

  const handleOnChange = (e) => {
    setFormData((prevData) => ({
      ...prevData,
      [e.target.name]: e.target.value,
    }))
  }

  const handleOnSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await dispatch(login(email, password, navigate))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={handleOnSubmit}
      className="mt-6 flex w-full flex-col gap-y-5"
    >
      {/* Email Address */}
      <label className="w-full space-y-1.5">
        <p className="text-xs font-semibold text-richblack-200 flex items-center justify-between">
          <span>Email Address <sup className="text-pink-200">*</sup></span>
        </p>
        <div className="relative flex items-center">
          <FiMail className="absolute left-3.5 text-base text-richblack-400 pointer-events-none" />
          <input
            required
            type="email"
            name="email"
            value={email}
            onChange={handleOnChange}
            placeholder="name@example.com"
            className="w-full rounded-xl border border-richblack-700 bg-richblack-900 py-3 pl-10 pr-4 text-sm text-richblack-5 placeholder-richblack-500 transition-all focus:border-yellow-50 focus:outline-none focus:ring-1 focus:ring-yellow-50/20"
          />
        </div>
      </label>

      {/* Password */}
      <label className="relative w-full space-y-1.5">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold text-richblack-200">
            Password <sup className="text-pink-200">*</sup>
          </p>
          <Link to="/forgot-password">
            <span className="text-xs font-medium text-yellow-50 hover:underline">
              Forgot Password?
            </span>
          </Link>
        </div>
        <div className="relative flex items-center">
          <FiLock className="absolute left-3.5 text-base text-richblack-400 pointer-events-none" />
          <input
            required
            type={showPassword ? "text" : "password"}
            name="password"
            value={password}
            onChange={handleOnChange}
            placeholder="Enter your password"
            className="w-full rounded-xl border border-richblack-700 bg-richblack-900 py-3 pl-10 pr-11 text-sm text-richblack-5 placeholder-richblack-500 transition-all focus:border-yellow-50 focus:outline-none focus:ring-1 focus:ring-yellow-50/20"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3.5 text-richblack-400 hover:text-white transition-colors"
          >
            {showPassword ? (
              <AiOutlineEyeInvisible fontSize={20} />
            ) : (
              <AiOutlineEye fontSize={20} />
            )}
          </button>
        </div>
      </label>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={submitting}
        className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-yellow-50 py-3 px-4 text-sm font-bold text-richblack-900 shadow-lg shadow-yellow-50/20 transition-all hover:bg-yellow-100 hover:scale-[0.99] active:scale-95 disabled:opacity-60"
      >
        <span>{submitting ? "Signing In..." : "Sign In"}</span>
        <FiArrowRight />
      </button>

      {/* Switch to Signup */}
      <p className="text-center text-xs text-richblack-400 pt-2">
        Don&apos;t have an account yet?{" "}
        <Link to="/signup" className="font-semibold text-yellow-50 hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  )
}

export default LoginForm
