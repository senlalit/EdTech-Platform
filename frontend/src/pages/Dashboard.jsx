import React from "react"
import { useSelector } from "react-redux"
import { Outlet } from "react-router-dom"
import Sidebar from "../components/core/Dashboard/Sidebar"

const Dashboard = () => {
  const { loading: authLoading } = useSelector((state) => state.auth)
  const { loading: profileLoading } = useSelector((state) => state.profile)

  if (profileLoading || authLoading) {
    return (
      <div className="grid min-h-[calc(100vh-4rem)] pt-16 place-items-center bg-richblack-900">
        <div className="spinner" />
      </div>
    )
  }

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] pt-16 bg-richblack-900">
      <Sidebar />
      <main className="min-w-0 flex-1 overflow-y-auto h-[calc(100vh-4rem)]">
        <div className="mx-auto w-11/12 max-w-[1080px] py-8 lg:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default Dashboard
