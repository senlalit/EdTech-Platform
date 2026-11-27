import React, { useState } from "react"
import { useForm } from "react-hook-form"
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai"
import { useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"

import { changePassword } from "../../../../services/operations/SettingsAPI"
import IconBtn from "../../../common/IconBtn"

export default function UpdatePassword() {
  const { token } = useSelector((state) => state.auth)
  const navigate = useNavigate()

  const [showOldPassword, setShowOldPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm()

  const submitPasswordForm = async (data) => {
    try {
      await changePassword(token, data)
    } catch (error) {
      console.log("ERROR MESSAGE - ", error.message)
    }
  }

  return (
    <form onSubmit={handleSubmit(submitPasswordForm)}>
      <div className="flex flex-col gap-y-6 rounded-2xl border border-richblack-700 bg-richblack-800/90 p-6 sm:p-8 backdrop-blur-md shadow-lg shadow-black/20">
        <div>
          <h2 className="text-lg font-semibold text-richblack-5">Security Credentials</h2>
          <p className="text-xs text-richblack-400">
            Keep your account secure with a strong password
          </p>
        </div>

        <div className="flex flex-col gap-5 lg:flex-row">
          <div className="relative flex flex-col gap-2 lg:w-[48%]">
            <label htmlFor="oldPassword" className="text-xs font-medium text-richblack-200">
              Current Password
            </label>
            <input
              type={showOldPassword ? "text" : "password"}
              name="oldPassword"
              id="oldPassword"
              placeholder="Enter Current Password"
              className="form-style pr-10"
              {...register("oldPassword", { required: true })}
            />
            <span
              onClick={() => setShowOldPassword((prev) => !prev)}
              className="absolute right-3 top-[34px] z-[10] cursor-pointer text-richblack-300 hover:text-white"
            >
              {showOldPassword ? (
                <AiOutlineEyeInvisible fontSize={20} />
              ) : (
                <AiOutlineEye fontSize={20} />
              )}
            </span>
            {errors.oldPassword && (
              <span className="-mt-1 text-xs text-yellow-100">
                Please enter your Current Password.
              </span>
            )}
          </div>

          <div className="relative flex flex-col gap-2 lg:w-[48%]">
            <label htmlFor="newPassword" className="text-xs font-medium text-richblack-200">
              New Password
            </label>
            <input
              type={showNewPassword ? "text" : "password"}
              name="newPassword"
              id="newPassword"
              placeholder="Enter New Password"
              className="form-style pr-10"
              {...register("newPassword", { required: true })}
            />
            <span
              onClick={() => setShowNewPassword((prev) => !prev)}
              className="absolute right-3 top-[34px] z-[10] cursor-pointer text-richblack-300 hover:text-white"
            >
              {showNewPassword ? (
                <AiOutlineEyeInvisible fontSize={20} />
              ) : (
                <AiOutlineEye fontSize={20} />
              )}
            </span>
            {errors.newPassword && (
              <span className="-mt-1 text-xs text-yellow-100">
                Please enter your New Password.
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 border-t border-richblack-700/60 pt-4">
          <button
            type="button"
            onClick={() => {
              navigate("/dashboard/my-profile")
            }}
            className="cursor-pointer rounded-lg border border-richblack-600 bg-richblack-700 px-5 py-2.5 text-sm font-semibold text-richblack-100 transition-colors hover:bg-richblack-600 hover:text-white"
          >
            Cancel
          </button>
          <IconBtn type="submit" text="Update Password" />
        </div>
      </div>
    </form>
  )
}
