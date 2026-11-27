import React from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { toast } from "react-hot-toast"
import { FiShield } from "react-icons/fi"

import IconBtn from "../../../common/IconBtn"
import { BuyCourse } from "../../../../services/operations/studentFeaturesAPI"

const RenderTotalAmount = () => {
  const { total, cart } = useSelector((state) => state.cart)
  const { token } = useSelector((state) => state.auth)
  const { user } = useSelector((state) => state.profile)

  const dispatch = useDispatch()
  const navigate = useNavigate()

  // Compute accurate total directly from all cart courses
  const calculatedTotal = cart.reduce(
    (sum, item) => sum + (Number(item?.price) || 0),
    0
  )
  const finalTotal = calculatedTotal || total || 0

  const handleBuyCourse = () => {
    if (!token) {
      toast.error("Please log in to purchase courses.")
      navigate("/login")
      return
    }

    const courseIds = cart
      .map((course) => course?._id)
      .filter(Boolean)

    if (courseIds.length === 0) {
      toast.error("Your cart has no valid courses.")
      return
    }

    if (!user) {
      toast.error("User details are not available. Please log in again.")
      return
    }

    BuyCourse(token, courseIds, user, navigate, dispatch)
  }

  return (
    <div className="rounded-2xl border border-richblack-700 bg-richblack-800/90 p-6 text-white backdrop-blur-md shadow-xl shadow-black/20">
      <h2 className="mb-4 text-lg font-semibold text-richblack-5">
        Order Summary
      </h2>

      <div className="space-y-3 border-b border-richblack-700/60 pb-4 text-sm">
        <div className="flex justify-between text-richblack-300">
          <span>Items Selected</span>
          <span className="font-semibold text-richblack-100">
            {cart.length} {cart.length === 1 ? "Course" : "Courses"}
          </span>
        </div>
        <div className="flex justify-between text-richblack-300">
          <span>Course Costs Subtotal</span>
          <span className="font-semibold text-richblack-100">
            ₹{finalTotal.toLocaleString("en-IN")}
          </span>
        </div>
      </div>

      <div className="my-5 flex items-baseline justify-between">
        <div>
          <span className="text-base font-semibold text-richblack-100 block">Total Amount</span>
          <span className="text-[11px] text-richblack-400">Sum of all course prices</span>
        </div>
        <span className="text-2xl font-black text-yellow-50">
          ₹{finalTotal.toLocaleString("en-IN")}
        </span>
      </div>

      <IconBtn
        text="Proceed to Checkout"
        onclick={handleBuyCourse}
        customClasses="w-full justify-center !py-3 text-base shadow-lg shadow-yellow-500/20"
      />

      <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-richblack-400">
        <FiShield className="text-caribbeangreen-200 text-sm" />
        <span>Secure 256-bit SSL encrypted checkout</span>
      </div>
    </div>
  )
}

export default RenderTotalAmount
