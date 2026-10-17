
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

    console.log("CAPTURE PAYMENT REQUEST:", {
      courses,
      userId: userId?.toString(),
      isCoursesArray: Array.isArray(courses),
    })

    if (!Array.isArray(courses) || courses.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one course ID",
      })
    }

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User authentication required",
      })
    }

    let totalAmount = 0

    for (const courseId of courses) {
      if (!mongoose.Types.ObjectId.isValid(courseId)) {
        return res.status(400).json({
          success: false,
          message: `Invalid course ID: ${courseId}`,
        })
      }

      const course = await Course.findById(courseId)

      console.log("PAYMENT DEBUG:", {
        courseId,
        courseFound: Boolean(course),
        courseName: course?.courseName,
        coursePrice: course?.price,
      })

      if (!course) {
        return res.status(404).json({
          success: false,
          message: `Course not found: ${courseId}`,
        })
      }

      const alreadyEnrolled = (course.studentsEnrolled || []).some(
        (studentId) => studentId.toString() === userId.toString()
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
          message: `Course price must be greater than zero: ${course.courseName}`,
        })
      }

      totalAmount += price
    }

    const options = {
      amount: Math.round(totalAmount * 100),
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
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

// Verify payment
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

    if (!process.env.RAZORPAY_SECRET) {
      return res.status(500).json({
        success: false,
        message: "Payment verification is not configured",
      })
    }

    const body = `${razorpay_order_id}|${razorpay_payment_id}`

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_SECRET)
      .update(body)
      .digest("hex")

    const signatureBuffer = Buffer.from(razorpay_signature, "hex")
    const expectedBuffer = Buffer.from(expectedSignature, "hex")

    if (
      signatureBuffer.length !== expectedBuffer.length ||
      !crypto.timingSafeEqual(signatureBuffer, expectedBuffer)
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment signature verification failed",
      })
    }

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

// Enroll student after verified payment
const enrollStudents = async (courses, userId) => {
  for (const courseId of courses) {
    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      throw new Error(`Invalid course ID: ${courseId}`)
    }

    const course = await Course.findById(courseId)

    if (!course) {
      throw new Error(`Course not found: ${courseId}`)
    }

    const student = await User.findById(userId)

    if (!student) {
      throw new Error(`Student not found: ${userId}`)
    }

    // Correct schema field: studentsEnrolled
    const alreadyEnrolled = (course.studentsEnrolled || []).some(
      (studentId) => studentId.toString() === userId.toString()
    )

    if (alreadyEnrolled) {
      // Keep the User document consistent if enrollment already exists.
      await User.findByIdAndUpdate(userId, {
        $addToSet: { courses: course._id },
      })

      continue
    }

    const courseProgress = await CourseProgress.create({
      courseID: course._id,
      userId,
      completedVideos: [],
    })

    await Course.findByIdAndUpdate(course._id, {
      $addToSet: { studentsEnrolled: userId },
    })

    const enrolledStudent = await User.findByIdAndUpdate(
      userId,
      {
        $addToSet: {
          courses: course._id,
          courseProgress: courseProgress._id,
        },
      },
      { new: true }
    )

    if (!enrolledStudent) {
      throw new Error(`Could not update student enrollment: ${userId}`)
    }

    console.log("ENROLLMENT SAVED:", {
      courseId: course._id.toString(),
      userId: userId.toString(),
      enrolled: (course.studentsEnrolled || []).some(
        (id) => id.toString() === userId.toString()
      ),
    })

    try {
      await mailSender(
        enrolledStudent.email,
        `Successfully Enrolled into ${course.courseName}`,
        courseEnrollmentEmail(
          course.courseName,
          `${enrolledStudent.firstName} ${enrolledStudent.lastName}`
        )
      )
    } catch (emailError) {
      console.error("ENROLLMENT EMAIL ERROR:", emailError.message)
    }
  }
}
