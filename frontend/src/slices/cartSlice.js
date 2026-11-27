
import { createSlice } from "@reduxjs/toolkit"
import { toast } from "react-hot-toast"

const getStoredValue = (key, fallback) => {
  try {
    const value = localStorage.getItem(key)
    return value !== null ? JSON.parse(value) : fallback
  } catch (error) {
    console.error(`Error reading ${key} from localStorage:`, error)
    return fallback
  }
}

const initialCart = getStoredValue("cart", [])
const safeInitialCart = Array.isArray(initialCart) ? initialCart : []
// Calculate accurate total directly from stored cart items
const initialTotal = safeInitialCart.reduce(
  (sum, item) => sum + (Number(item?.price) || 0),
  0
)
const initialTotalItems = safeInitialCart.length

const initialState = {
  cart: safeInitialCart,
  total: initialTotal,
  totalItems: initialTotalItems,
}

const saveCart = (state) => {
  localStorage.setItem("cart", JSON.stringify(state.cart))
  localStorage.setItem("total", JSON.stringify(state.total))
  localStorage.setItem("totalItems", JSON.stringify(state.totalItems))
}

const cartSlice = createSlice({
  name: "cart",
  initialState,

  reducers: {
    addToCart: (state, action) => {
      const course = action.payload

      if (!course?._id) {
        toast.error("Invalid course details")
        return
      }

      const alreadyExists = state.cart.some(
        (item) => item._id === course._id
      )

      if (alreadyExists) {
        toast.error("Course already in cart")
        return
      }

      state.cart.push(course)
      state.totalItems = state.cart.length
      state.total = state.cart.reduce(
        (sum, item) => sum + (Number(item?.price) || 0),
        0
      )

      saveCart(state)
      toast.success("Course added to cart")
    },

    removeFromCart: (state, action) => {
      const courseId = action.payload

      state.cart = state.cart.filter((item) => item._id !== courseId)
      state.totalItems = state.cart.length
      state.total = state.cart.reduce(
        (sum, item) => sum + (Number(item?.price) || 0),
        0
      )

      saveCart(state)
      toast.success("Course removed from cart")
    },

    resetCart: (state) => {
      state.cart = []
      state.total = 0
      state.totalItems = 0

      localStorage.removeItem("cart")
      localStorage.removeItem("total")
      localStorage.removeItem("totalItems")
    },
  },
})

export const { addToCart, removeFromCart, resetCart } = cartSlice.actions

export default cartSlice.reducer
