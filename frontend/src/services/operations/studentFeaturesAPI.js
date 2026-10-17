
import { toast } from "react-hot-toast"

import rzpLogo from "../../assets/Logo/rzp_logo.png"
import { resetCart } from "../../slices/cartSlice"
import { setPaymentLoading } from "../../slices/courseSlice"
import { apiConnector } from "../apiconnector"
import { studentEndpoints } from "../apis"

const {
  COURSE_PAYMENT_API,
  COURSE_VERIFY_API,
  SEND_PAYMENT_SUCCESS_EMAIL_API,
} = studentEndpoints

// Load Razorpay SDK
function loadScript(src) {
  return new Promise((resolve) => {
    const script = document.createElement("script")
    script.src = src
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

// Buy Course
export async function BuyCourse(
  token,
  courses,
  user_details,
  navigate,
  dispatch
) {
  console.log("========== BUY COURSE DEBUG ==========")
  console.log("COURSES RECEIVED:", courses)
  console.log("TOKEN AVAILABLE:", Boolean(token))
  console.log("PAYMENT API URL:", COURSE_PAYMENT_API)

  const toastId = toast.loading("Creating payment order...")

  try {
    if (!token) {
      throw new Error("Please log in before purchasing a course.")
    }

    if (!Array.isArray(courses) || courses.length === 0) {
      throw new Error("Your cart contains no course IDs.")
    }

    // Validate ID format before sending the request
    const invalidIds = courses.filter(
      (id) =>
        typeof id !== "string" ||
        !/^[a-fA-F0-9]{24}$/.test(id)
    )

    if (invalidIds.length > 0) {
      console.error("INVALID COURSE IDS:", invalidIds)
      throw new Error("The cart contains an invalid course ID.")
    }

    // Request an order from the backend first.
    // Do not load Razorpay until the backend responds successfully.
    let orderResponse

    try {
      orderResponse = await apiConnector(
        "POST",
        COURSE_PAYMENT_API,
        { courses },
        {
          Authorization: `Bearer ${token}`,
        }
      )

      console.log("BACKEND HTTP STATUS:", orderResponse.status)
      console.log("BACKEND RESPONSE DATA:", orderResponse.data)
    } catch (error) {
      console.error("========== BACKEND REQUEST FAILED ==========")
      console.error("REQUEST URL:", error?.config?.url)
      console.error("HTTP STATUS:", error?.response?.status)
      console.error("RESPONSE BODY:", error?.response?.data)
      console.error("ERROR MESSAGE:", error.message)
      throw error
    }

    if (!orderResponse?.data?.success) {
      throw new Error(
        orderResponse?.data?.message ||
          "The backend could not create a payment order."
      )
    }

    const orderData = orderResponse.data.data

    if (
      !orderData?.id ||
      !Number.isFinite(Number(orderData.amount)) ||
      Number(orderData.amount) <= 0
    ) {
      console.error("INVALID ORDER DATA:", orderData)
      throw new Error(
        "The backend returned an invalid payment order. Check the course price."
      )
    }

    // Load Razorpay only after successful order creation
    const sdkLoaded = await loadScript(
      "https://checkout.razorpay.com/v1/checkout.js"
    )

    if (!sdkLoaded) {
      throw new Error(
        "Razorpay could not load. Check your internet connection."
      )
    }

    const razorpayKey = process.env.REACT_APP_RAZORPAY_KEY_ID

    if (!razorpayKey) {
      throw new Error(
        "Razorpay key is missing. Check REACT_APP_RAZORPAY_KEY_ID in your frontend environment."
      )
    }

    const options = {
      key: razorpayKey,
      currency: orderData.currency,
      amount: String(orderData.amount),
      order_id: orderData.id,
      name: "StudyNotion",
      description: "Course purchase",
      image: rzpLogo,

      prefill: {
        name: `${user_details?.firstName || ""} ${
          user_details?.lastName || ""
        }`.trim(),
        email: user_details?.email || "",
      },

      handler: function (response) {
        sendPaymentSuccessEmail(
          response,
          orderData.amount,
          token
        )

        verifyPayment(
          {
            ...response,
            courses,
          },
          token,
          navigate,
          dispatch
        )
      },
    }

    const paymentObject = new window.Razorpay(options)

    paymentObject.on("payment.failed", function (response) {
      console.error(
        "RAZORPAY PAYMENT FAILED:",
        response?.error
      )
      toast.error(
        response?.error?.description || "Payment failed."
      )
    })

    paymentObject.open()
  } catch (error) {
    console.error("BUY COURSE ERROR:", error)

    toast.error(
      error?.response?.data?.message ||
        error.message ||
        "Could not create payment order."
    )
  } finally {
    toast.dismiss(toastId)
  }
}

// Verify Payment
async function verifyPayment(
  bodyData,
  token,
  navigate,
  dispatch
) {
  const toastId = toast.loading("Verifying payment...")
  dispatch(setPaymentLoading(true))

  try {
    const response = await apiConnector(
      "POST",
      COURSE_VERIFY_API,
      bodyData,
      {
        Authorization: `Bearer ${token}`,
      }
    )

    console.log("PAYMENT VERIFICATION RESPONSE:", response.data)

    if (!response?.data?.success) {
      throw new Error(
        response?.data?.message ||
          "Payment verification failed."
      )
    }

    toast.success(
      "Payment successful. You are enrolled in the course."
    )

    dispatch(resetCart())
    navigate("/dashboard/enrolled-courses")
  } catch (error) {
    console.error("PAYMENT VERIFICATION ERROR:", error)
    console.error(
      "VERIFICATION RESPONSE:",
      error?.response?.data
    )

    toast.error(
      error?.response?.data?.message ||
        error.message ||
        "Could not verify payment."
    )
  } finally {
    toast.dismiss(toastId)
    dispatch(setPaymentLoading(false))
  }
}

// Send Payment Success Email
async function sendPaymentSuccessEmail(
  response,
  amount,
  token
) {
  try {
    const result = await apiConnector(
      "POST",
      SEND_PAYMENT_SUCCESS_EMAIL_API,
      {
        orderId: response.razorpay_order_id,
        paymentId: response.razorpay_payment_id,
        amount,
      },
      {
        Authorization: `Bearer ${token}`,
      }
    )

    console.log("PAYMENT SUCCESS EMAIL RESPONSE:", result.data)
  } catch (error) {
    console.error("PAYMENT SUCCESS EMAIL ERROR:", error)
    console.error(
      "EMAIL RESPONSE:",
      error?.response?.data
    )
  }
}
