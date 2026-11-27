import React from "react"
import { useSelector } from "react-redux"
import { useNavigate, Link } from "react-router-dom"
import { HiOutlineShoppingBag } from "react-icons/hi"
import { FiChevronRight } from "react-icons/fi"
import RenderCartCourses from "./RenderCartCourses"
import RenderTotalAmount from "./RenderTotalAmount"

export default function Cart() {
  const { cart, totalItems } = useSelector((state) => state.cart)
  const navigate = useNavigate()

  const totalAmount = cart.reduce(
    (sum, item) => sum + (Number(item?.price) || 0),
    0
  )

  return (
    <div className="w-full text-white space-y-8">
      {/* Breadcrumb Navigation relative to Navbar */}
      <nav className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-richblack-400">
        <Link to="/" className="hover:text-yellow-50 transition-colors">
          Home
        </Link>
        <FiChevronRight className="text-[10px]" />
        <span>Dashboard</span>
        <FiChevronRight className="text-[10px]" />
        <span className="text-yellow-50">Your Cart</span>
      </nav>

      {/* Header */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-richblack-400">
          Checkout Center
        </p>
        <div className="mt-1 flex items-baseline gap-3">
          <h1 className="text-3xl font-extrabold text-richblack-5 tracking-tight">
            Your Cart
          </h1>
          <span className="text-sm font-semibold text-yellow-50">
            ({totalItems} {totalItems === 1 ? "course" : "courses"}
            {cart.length > 0 ? ` • Total: ₹${totalAmount.toLocaleString("en-IN")}` : ""})
          </span>
        </div>
      </div>

      {cart.length > 0 ? (
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
          {/* Courses List */}
          <div className="flex-1">
            <RenderCartCourses />
          </div>

          {/* Sticky Total / Checkout Card */}
          <div className="w-full lg:w-[360px] shrink-0 sticky top-6">
            <RenderTotalAmount />
          </div>
        </div>
      ) : (
        <div className="flex min-h-[380px] flex-col items-center justify-center rounded-3xl border border-dashed border-richblack-800 bg-richblack-800/40 p-8 text-center backdrop-blur-md">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-richblack-700/60 text-yellow-50">
            <HiOutlineShoppingBag size={34} />
          </div>
          <h2 className="mb-2 text-xl font-bold text-richblack-5">
            Your cart is currently empty
          </h2>
          <p className="mb-6 max-w-sm text-sm text-richblack-300 leading-relaxed">
            Looks like you haven&apos;t added any courses yet. Browse our catalog and start acquiring in-demand tech skills.
          </p>
          <button
            type="button"
            onClick={() => navigate("/catalog/web-development")}
            className="rounded-xl bg-yellow-50 px-6 py-2.5 text-xs font-bold text-richblack-900 transition-all hover:bg-yellow-100 shadow-[0_0_12px_rgba(255,214,10,0.25)]"
          >
            Explore Catalog
          </button>
        </div>
      )}
    </div>
  )
}
