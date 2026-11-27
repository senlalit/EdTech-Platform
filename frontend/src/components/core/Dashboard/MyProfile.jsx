import React from "react"
import { useSelector } from "react-redux"
import { useNavigate, Link } from "react-router-dom"
import { RiEditBoxLine } from "react-icons/ri"
import { FiMail, FiPhone, FiCalendar, FiUser, FiAward, FiChevronRight } from "react-icons/fi"
import IconBtn from "../../common/IconBtn"

const MyProfile = () => {
  const { user } = useSelector((state) => state.profile)
  const navigate = useNavigate()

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
        <span className="text-yellow-50">My Profile</span>
      </nav>

      {/* Page Title */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-richblack-400">
          Account Overview
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-richblack-5 tracking-tight">
          My Profile
        </h1>
      </div>

      {/* Section 1: Hero Profile Card */}
      <div className="relative overflow-hidden rounded-3xl border border-richblack-800 bg-richblack-800/60 p-6 sm:p-8 backdrop-blur-md shadow-xl shadow-black/20">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-5">
            <div className="relative">
              <img
                src={user?.image}
                alt={`profile-${user?.firstName}`}
                className="aspect-square w-20 sm:w-24 rounded-full object-cover ring-4 ring-richblack-700 shadow-md"
              />
              <span className="absolute bottom-1 right-1 h-4 w-4 rounded-full bg-caribbeangreen-200 ring-2 ring-richblack-800" />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-3">
                <h2 className="text-xl sm:text-2xl font-bold text-richblack-5">
                  {user?.firstName} {user?.lastName}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full border border-yellow-50/40 bg-yellow-900/30 px-3 py-0.5 text-xs font-semibold text-yellow-50">
                  <FiAward className="text-xs" />
                  {user?.accountType || "Student"}
                </span>
              </div>
              <p className="flex items-center gap-2 text-sm text-richblack-300">
                <FiMail className="text-richblack-400" />
                {user?.email}
              </p>
            </div>
          </div>

          <IconBtn
            text="Edit Profile"
            onclick={() => navigate("/dashboard/settings")}
            customClasses="shadow-sm !py-2 !px-4 text-xs font-bold"
          >
            <RiEditBoxLine className="text-base" />
          </IconBtn>
        </div>
      </div>

      {/* Section 2: Biography / About */}
      <div className="rounded-3xl border border-richblack-800 bg-richblack-800/50 p-6 sm:p-8 backdrop-blur-md">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-richblack-5">About & Bio</h3>
          <button
            type="button"
            onClick={() => navigate("/dashboard/settings")}
            className="flex items-center gap-1.5 text-xs font-semibold text-yellow-50 hover:underline"
          >
            <RiEditBoxLine /> Edit
          </button>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-richblack-300">
          {user?.additionalDetails?.about ||
            "Write something about yourself, your technical specialties, or career objectives to let instructors and peers know you better."}
        </p>
      </div>

      {/* Section 3: Personal Details Grid */}
      <div className="rounded-3xl border border-richblack-800 bg-richblack-800/50 p-6 sm:p-8 backdrop-blur-md space-y-6">
        <div className="flex items-center justify-between border-b border-richblack-800 pb-4">
          <h3 className="text-lg font-bold text-richblack-5">Personal Details</h3>
          <button
            type="button"
            onClick={() => navigate("/dashboard/settings")}
            className="flex items-center gap-1.5 text-xs font-semibold text-yellow-50 hover:underline"
          >
            <RiEditBoxLine /> Edit
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {/* First Name */}
          <div className="rounded-2xl border border-richblack-800/80 bg-richblack-900/50 p-4">
            <p className="text-xs font-medium text-richblack-400 flex items-center gap-1.5">
              <FiUser /> First Name
            </p>
            <p className="mt-1 text-sm font-semibold text-richblack-5">
              {user?.firstName || "—"}
            </p>
          </div>

          {/* Last Name */}
          <div className="rounded-2xl border border-richblack-800/80 bg-richblack-900/50 p-4">
            <p className="text-xs font-medium text-richblack-400 flex items-center gap-1.5">
              <FiUser /> Last Name
            </p>
            <p className="mt-1 text-sm font-semibold text-richblack-5">
              {user?.lastName || "—"}
            </p>
          </div>

          {/* Email */}
          <div className="rounded-2xl border border-richblack-800/80 bg-richblack-900/50 p-4">
            <p className="text-xs font-medium text-richblack-400 flex items-center gap-1.5">
              <FiMail /> Primary Email
            </p>
            <p className="mt-1 text-sm font-semibold text-richblack-5 truncate">
              {user?.email || "—"}
            </p>
          </div>

          {/* Phone */}
          <div className="rounded-2xl border border-richblack-800/80 bg-richblack-900/50 p-4">
            <p className="text-xs font-medium text-richblack-400 flex items-center gap-1.5">
              <FiPhone /> Contact Number
            </p>
            <p className="mt-1 text-sm font-semibold text-richblack-5">
              {user?.additionalDetails?.contactNumber || "Add contact number"}
            </p>
          </div>

          {/* Gender */}
          <div className="rounded-2xl border border-richblack-800/80 bg-richblack-900/50 p-4">
            <p className="text-xs font-medium text-richblack-400">Gender</p>
            <p className="mt-1 text-sm font-semibold text-richblack-5">
              {user?.additionalDetails?.gender || "Add gender"}
            </p>
          </div>

          {/* Date of Birth */}
          <div className="rounded-2xl border border-richblack-800/80 bg-richblack-900/50 p-4">
            <p className="text-xs font-medium text-richblack-400 flex items-center gap-1.5">
              <FiCalendar /> Date Of Birth
            </p>
            <p className="mt-1 text-sm font-semibold text-richblack-5">
              {user?.additionalDetails?.dateOfBirth || "Add date of birth"}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MyProfile
