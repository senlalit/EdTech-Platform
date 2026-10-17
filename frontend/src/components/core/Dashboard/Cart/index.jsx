
import { useSelector } from "react-redux"

import RenderCartCourses from "./RenderCartCourses"
import RenderTotalAmount from "./RenderTotalAmount"

export default function Cart() {
  const { cart, total, totalItems } = useSelector((state) => state.cart)

  return (
    <div className="text-white">
      <h1>Your Cart</h1>
      <p>{totalItems} Courses in Cart</p>

      {cart.length > 0 ? (
        <div>
          <RenderCartCourses />
          <RenderTotalAmount />
        </div>
      ) : (
        <p>Your Cart is Empty</p>
      )}
    </div>
  )
}