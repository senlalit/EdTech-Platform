import React from "react"
import { Link } from "react-router-dom"
import { FiChevronRight } from "react-icons/fi"
import ChangeProfilePicture from "./ChangeProfilePicture"
import DeleteAccount from "./DeleteAccount"
import EditProfile from "./EditProfile"
import UpdatePassword from "./UpdatePassword"

export default function Settings() {
  return (
    <div className="mx-auto flex w-full max-w-[1020px] flex-col gap-8 text-white">
      {/* Breadcrumb Navigation relative to Navbar */}
      <nav className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-richblack-400">
        <Link to="/" className="hover:text-yellow-50 transition-colors">
          Home
        </Link>
        <FiChevronRight className="text-[10px]" />
        <span>Dashboard</span>
        <FiChevronRight className="text-[10px]" />
        <span className="text-yellow-50">Settings</span>
      </nav>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-richblack-400">
          Preferences & Security
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-richblack-5 tracking-tight">
          Account Settings
        </h1>
      </div>

      {/* Change Profile Picture */}
      <ChangeProfilePicture />

      {/* Edit Profile Info */}
      <EditProfile />

      {/* Update Password */}
      <UpdatePassword />

      {/* Danger Zone: Delete Account */}
      <DeleteAccount />
    </div>
  )
}
