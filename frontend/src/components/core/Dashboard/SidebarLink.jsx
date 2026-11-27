import React from "react"
import * as Icons from "react-icons/vsc"
import { NavLink, matchPath, useLocation } from "react-router-dom"

const SidebarLink = ({ link, iconName }) => {
  const Icon = Icons[iconName]
  const location = useLocation()

  const matchRoute = (route) => {
    return matchPath({ path: route }, location.pathname)
  }

  const isActive = matchRoute(link.path)

  return (
    <NavLink
      to={link.path}
      className={`group relative flex items-center gap-x-2 px-8 py-2.5 text-sm font-medium transition-all duration-200 ${
        isActive
          ? "bg-yellow-900/30 text-yellow-50 font-semibold"
          : "text-richblack-300 hover:bg-richblack-700/50 hover:text-richblack-50"
      }`}
    >
      {/* Active Accent Bar */}
      <span
        className={`absolute left-0 top-0 h-full w-[3px] rounded-r-md bg-yellow-50 transition-opacity duration-200 ${
          isActive ? "opacity-100 shadow-[0_0_8px_rgba(255,214,10,0.8)]" : "opacity-0"
        }`}
      />

      {Icon && (
        <Icon
          className={`text-lg transition-transform duration-200 ${
            isActive ? "text-yellow-50 scale-105" : "text-richblack-400 group-hover:text-richblack-200"
          }`}
        />
      )}
      <span className="truncate">{link.name}</span>
    </NavLink>
  )
}

export default SidebarLink
