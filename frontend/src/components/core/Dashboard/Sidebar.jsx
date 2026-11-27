import React, { useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { VscSignOut } from "react-icons/vsc"

import { sidebarLinks } from "../../../data/dashboard-links"
import { logout } from "../../../services/operations/authApi"
import ConfirmationModal from "../../common/ConfirmationModal"
import SidebarLink from "./SidebarLink"

const Sidebar = () => {
  const { user, loading: profileLoading } = useSelector((state) => state.profile)
  const { loading: authLoading } = useSelector((state) => state.auth)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [confirmationModal, setConfirmationModal] = useState(null)

  if (profileLoading || authLoading) {
    return (
      <div className="grid h-[calc(100vh-4rem)] min-w-[220px] place-items-center border-r border-richblack-700 bg-richblack-800">
        <div className="spinner" />
      </div>
    )
  }

  return (
    <aside className="text-white shrink-0">
      <div className="flex min-w-[222px] flex-col justify-between border-r border-richblack-800 bg-richblack-800/95 py-6 h-[calc(100vh-4rem)] sticky top-16 backdrop-blur-md">
        {/* Navigation Links */}
        <div className="flex flex-col gap-1">
          <div className="px-6 mb-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-richblack-400">
              {user?.accountType === "Instructor" ? "Instructor Workspace" : "Student Hub"}
            </p>
          </div>

          {sidebarLinks.map((link) => {
            if (link.type && user?.accountType !== link.type) return null
            return (
              <SidebarLink key={link.id} link={link} iconName={link.icon} />
            )
          })}

          <div className="mx-auto my-4 h-[1px] w-10/12 bg-richblack-700" />

          <SidebarLink
            link={{ name: "Settings", path: "dashboard/settings" }}
            iconName="VscSettingsGear"
          />

          <button
            type="button"
            onClick={() =>
              setConfirmationModal({
                text1: "Are you sure you want to log out?",
                text2: "You will be signed out of your StudyNotion session.",
                btn1Text: "Logout",
                btn2Text: "Cancel",
                btn1Handler: () => dispatch(logout(navigate)),
                btn2Handler: () => setConfirmationModal(null),
              })
            }
            className="px-6 py-2.5 text-sm font-medium text-richblack-300 transition-all hover:bg-richblack-700 hover:text-richblack-5"
          >
            <div className="flex items-center gap-x-2">
              <VscSignOut className="text-lg text-richblack-400" />
              <span>Logout</span>
            </div>
          </button>
        </div>

        {/* User Status Card */}
        <div className="mx-4 rounded-xl border border-richblack-700 bg-richblack-900/60 p-3">
          <div className="flex items-center gap-3">
            <img
              src={user?.image}
              alt={user?.firstName}
              className="h-9 w-9 rounded-full object-cover ring-1 ring-yellow-50/50"
            />
            <div className="truncate">
              <p className="truncate text-xs font-semibold text-richblack-5">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="truncate text-[10px] text-richblack-400">
                {user?.email}
              </p>
            </div>
          </div>
        </div>
      </div>

      {confirmationModal && <ConfirmationModal modalData={confirmationModal} />}
    </aside>
  )
}

export default Sidebar
