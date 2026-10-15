import React from "react"
import { useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import IconBtn from "../../common/IconBtn"

const MyProfile = () => {
  const { user } = useSelector((state) => state.profile)
  const navigate = useNavigate()

  return (
    <div className="mx-auto flex w-full max-w-[900px] flex-col gap-8 text-white">
      <h1 className="text-3xl font-medium text-richblack-5">
        My Profile
      </h1>

      {/* Section 1: Profile Information */}
      <div className="flex flex-col items-start justify-between gap-6 rounded-xl border border-richblack-700 bg-richblack-800 p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <img
            src={user?.image}
            alt={`profile-${user?.firstName}`}
            className="aspect-square w-[78px] rounded-full object-cover"
          />

          <div className="flex flex-col gap-1">
            <p className="text-lg font-semibold text-richblack-5">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-sm text-richblack-300">
              {user?.email}
            </p>
          </div>
        </div>

        <IconBtn
          text="Edit"
          onclick={() => navigate("/dashboard/settings")}
        />
      </div>

      {/* Section 2: About */}
      <div className="rounded-xl border border-richblack-700 bg-richblack-800 p-6">
        <div className="mb-4 flex items-center justify-between gap-4">
          <p className="text-lg font-semibold text-richblack-5">
            About
          </p>

          <IconBtn
            text="Edit"
            onclick={() => navigate("/dashboard/settings")}
          />
        </div>

        <p className="text-sm text-richblack-300">
          {user?.additionalDetails?.about ??
            "Write Something about Yourself"}
        </p>
      </div>

      {/* Section 3: Personal Details */}
      <div className="rounded-xl border border-richblack-700 bg-richblack-800 p-6">
        <div className="mb-6 flex items-center justify-between gap-4">
          <p className="text-lg font-semibold text-richblack-5">
            Personal Details
          </p>

          <IconBtn
            text="Edit"
            onclick={() => navigate("/dashboard/settings")}
          />
        </div>

        <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <p className="text-sm text-richblack-400">First Name</p>
            <p className="text-sm font-medium text-richblack-5">
              {user?.firstName || "—"}
            </p>
          </div>

          <div className="flex flex-col gap-1">
            <p className="text-sm text-richblack-400">Last Name</p>
            <p className="text-sm font-medium text-richblack-5">
              {user?.lastName || "—"}
            </p>
          </div>

          <div className="flex flex-col gap-1">
            <p className="text-sm text-richblack-400">Email</p>
            <p className="break-all text-sm font-medium text-richblack-5">
              {user?.email || "—"}
            </p>
          </div>

          <div className="flex flex-col gap-1">
            <p className="text-sm text-richblack-400">Phone Number</p>
            <p className="text-sm font-medium text-richblack-5">
              {user?.additionalDetails?.contactNumber ||
                "Add Contact Number"}
            </p>
          </div>

          <div className="flex flex-col gap-1">
            <p className="text-sm text-richblack-400">Gender</p>
            <p className="text-sm font-medium text-richblack-5">
              {user?.additionalDetails?.gender || "Add Gender"}
            </p>
          </div>

          <div className="flex flex-col gap-1">
            <p className="text-sm text-richblack-400">Date Of Birth</p>
            <p className="text-sm font-medium text-richblack-5">
              {user?.additionalDetails?.dateOfBirth ||
                "Add Date of Birth"}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MyProfile
