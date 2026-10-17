
import React from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { toast } from "react-hot-toast"

import IconBtn from "../../../common/IconBtn"
import { BuyCourse } from "../../../../services/operations/studentFeaturesAPI"

const RenderTotalAmount = () => {
  const { total, cart } = useSelector((state) => state.cart)
  const { token } = useSelector((state) => state.auth)
  const { user } = useSelector((state) => state.profile)

  const dispatch = useDispatch()
  const navigate = useNavigate()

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
    <div className="mt-6 rounded-xl border border-richblack-700 bg-richblack-800 p-6 text-white">
      <h2 className="mb-4 text-xl font-semibold">Order Summary</h2>

      <div className="mb-3 flex justify-between text-richblack-300">
        <span>Courses in cart</span>
        <span>{cart.length}</span>
      </div>

      <div className="mb-4 flex justify-between border-b border-richblack-600 pb-4">
        <span>Subtotal</span>
        <span>₹{total}</span>
      </div>

      <div className="mb-6 flex justify-between text-lg font-semibold">
        <span>Total</span>
        <span className="text-yellow-100">₹{total}</span>
      </div>

      <IconBtn
        text="Buy Now"
        onclick={handleBuyCourse}
        customClasses="w-full justify-center"
      />

      <p className="mt-3 text-center text-xs text-richblack-300">
        Secure checkout powered by Razorpay
      </p>
    </div>
  )
}

export default RenderTotalAmount
