
const { instance } = require("../config/razorpay")
const Course = require("../models/Course")
const crypto = require("crypto")
const User = require("../models/User")
const mailSender = require("../utils/mailSender")
const mongoose = require("mongoose")

const {
  courseEnrollmentEmail,
} = require("../mail/templates/courseEnrollmentEmail")

const {
  paymentSuccessEmail,
} = require("../mail/templates/paymentSuccessEmail")

const CourseProgress = require("../models/CourseProgress")

// Capture payment and initiate Razorpay order
exports.capturePayment = async (req, res) => {
  try {
    const { courses } = req.body
    const userId = req.user?.id || req.user?._id

    if (!Array.isArray(courses) || courses.length === 0 || !userId) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid course IDs and authenticate",
      })
    }

    if (
      courses.some((id) => !mongoose.Types.ObjectId.isValid(id)) ||
      new Set(courses.map(String)).size !== courses.length
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or duplicate course IDs",
      })
    }

    let totalAmount = 0

    for (const courseId of courses) {
      const course = await Course.findById(courseId)

      if (!course) {
        return res.status(404).json({
          success: false,
          message: `Course not found: ${courseId}`,
        })
      }

      const alreadyEnrolled = (course.studentsEnrolled || []).some(
        (id) => id.toString() === userId.toString()
      )

      if (alreadyEnrolled) {
        return res.status(400).json({
          success: false,
          message: `Already enrolled in ${course.courseName}`,
        })
      }

      const price = Number(course.price)

      if (!Number.isFinite(price) || price <= 0) {
        return res.status(400).json({
          success: false,
          message: `Invalid price for ${course.courseName}`,
        })
      }

      totalAmount += price
    }

    const options = {
      amount: Math.round(totalAmount * 100),
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
      notes: {
        userId: userId.toString(),
        courseIds: courses.map(String).sort().join(","),
      },
    }

    const paymentResponse = await instance.orders.create(options)

    return res.status(200).json({
      success: true,
      data: paymentResponse,
    })
  } catch (error) {
    console.error("CAPTURE PAYMENT ERROR:", error)

    return res.status(500).json({
      success: false,
      message: error.message || "Could not initiate payment",
    })
  }
}

// Verify payment before enrollment
exports.verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      courses,
    } = req.body

    const userId = req.user?.id || req.user?._id

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature ||
      !Array.isArray(courses) ||
      courses.length === 0 ||
      !userId
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment details are incomplete",
      })
    }

    if (
      courses.some((id) => !mongoose.Types.ObjectId.isValid(id)) ||
      new Set(courses.map(String)).size !== courses.length
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or duplicate course IDs",
      })
    }

    if (!process.env.RAZORPAY_SECRET) {
      return res.status(500).json({
        success: false,
        message: "Payment verification is not configured",
      })
    }

    // Verify Razorpay signature.
    const body = `${razorpay_order_id}|${razorpay_payment_id}`

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_SECRET)
      .update(body)
      .digest("hex")

    // Do not reject based on an additional regex check.
    // Compare the supplied signature with the expected HMAC.
    let signatureBuffer

    try {
      signatureBuffer = Buffer.from(razorpay_signature, "hex")
    } catch {
      return res.status(400).json({
        success: false,
        message: "Payment signature verification failed",
      })
    }

    const expectedBuffer = Buffer.from(expectedSignature, "hex")

    if (
      signatureBuffer.length !== expectedBuffer.length ||
      !crypto.timingSafeEqual(signatureBuffer, expectedBuffer) ||
      signatureBuffer.toString("hex") !== razorpay_signature.toLowerCase()
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment signature verification failed",
      })
    }

    // Verify the order and payment directly with Razorpay.
    const [order, payment] = await Promise.all([
      instance.orders.fetch(razorpay_order_id),
      instance.payments.fetch(razorpay_payment_id),
    ])

    if (
      order.id !== razorpay_order_id ||
      payment.id !== razorpay_payment_id ||
      payment.order_id !== razorpay_order_id ||
      payment.status !== "captured" ||
      payment.captured !== true ||
      order.currency !== "INR" ||
      payment.currency !== "INR" ||
      payment.amount !== order.amount
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment status or order details do not match",
      })
    }

    // Confirm that this order belongs to this student and course selection.
    const orderCourseIds = (order.notes?.courseIds || "")
      .split(",")
      .filter(Boolean)
      .sort()

    const requestedCourseIds = courses.map(String).sort()

    if (
      order.notes?.userId !== userId.toString() ||
      JSON.stringify(orderCourseIds) !==
        JSON.stringify(requestedCourseIds)
    ) {
      return res.status(400).json({
        success: false,
        message: "Order does not match this student or course selection",
      })
    }

    // Verify the amount against server-side course prices.
    const expectedCourses = await Course.find({
      _id: { $in: requestedCourseIds },
    })

    if (
      expectedCourses.length !== requestedCourseIds.length ||
      expectedCourses.some(
        (course) =>
          !Number.isFinite(Number(course.price)) ||
          Number(course.price) <= 0
      ) ||
      Math.round(
        expectedCourses.reduce(
          (total, course) => total + Number(course.price),
          0
        ) * 100
      ) !== order.amount
    ) {
      return res.status(400).json({
        success: false,
        message: "Order amount does not match the selected courses",
      })
    }

    // Enroll only after successful verification.
    await enrollStudents(courses, userId)

    return res.status(200).json({
      success: true,
      message: "Payment verified and enrollment completed",
    })
  } catch (error) {
    console.error("VERIFY PAYMENT ERROR:", error)

    return res.status(500).json({
      success: false,
      message: error.message || "Could not verify payment",
    })
  }
}

// Send payment success email
exports.sendPaymentSuccessEmail = async (req, res) => {
  try {
    const { orderId, paymentId, amount } = req.body
    const userId = req.user?.id || req.user?._id

    if (!orderId || !paymentId || amount == null || !userId) {
      return res.status(400).json({
        success: false,
        message: "Please provide all payment details",
      })
    }

    const student = await User.findById(userId)

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      })
    }

    await mailSender(
      student.email,
      "Payment Received",
      paymentSuccessEmail(
        `${student.firstName} ${student.lastName}`,
        amount / 100,
        orderId,
        paymentId
      )
    )

    return res.status(200).json({
      success: true,
      message: "Payment success email sent",
    })
  } catch (error) {
    console.error("PAYMENT SUCCESS EMAIL ERROR:", error)

    return res.status(500).json({
      success: false,
      message: "Could not send payment success email",
    })
  }
}

// Enroll student and keep enrollment/progress references synchronized.
const enrollStudents = async (courses, userId) => {
  const student = await User.findById(userId)

  if (!student) {
    throw new Error(`Student not found: ${userId}`)
  }

  for (const courseId of courses) {
    const course = await Course.findById(courseId)

    if (!course) {
      throw new Error(`Course not found: ${courseId}`)
    }

    // Add student to course enrollment list without duplicates.
    await Course.updateOne(
      { _id: course._id },
      { $addToSet: { studentsEnrolled: student._id } }
    )

    // Add course to student's course list without duplicates.
    await User.updateOne(
      { _id: student._id },
      { $addToSet: { courses: course._id } }
    )

    // Reuse an existing progress record if one exists.
    let progress = await CourseProgress.findOne({
      userId: student._id,
      courseID: course._id,
    })

    if (!progress) {
      try {
        progress = await CourseProgress.create({
          userId: student._id,
          courseID: course._id,
          completedVideos: [],
        })
      } catch (error) {
        if (error.code !== 11000) throw error

        // Another request may have created the record concurrently.
        progress = await CourseProgress.findOne({
          userId: student._id,
          courseID: course._id,
        })

        if (!progress) throw error
      }
    }

    // Ensure the student references the progress record.
    await User.updateOne(
      { _id: student._id },
      { $addToSet: { courseProgress: progress._id } }
    )

    console.log("ENROLLMENT SYNC COMPLETE:", {
      userId: student._id.toString(),
      courseId: course._id.toString(),
      progressId: progress._id.toString(),
    })

    // Email failure must not undo enrollment.
    try {
      await mailSender(
        student.email,
        `Successfully Enrolled into ${course.courseName}`,
        courseEnrollmentEmail(
          course.courseName,
          `${student.firstName} ${student.lastName}`
        )
      )
    } catch (emailError) {
      console.error("ENROLLMENT EMAIL ERROR:", emailError.message)
    }
  }
}
