
const mongoose = require("mongoose")

const courseProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    courseID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    completedVideos: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "SubSection",
      },
    ],
  },
  { timestamps: true }
)

courseProgressSchema.index(
  { userId: 1, courseID: 1 },
  { unique: true }
)



module.exports = mongoose.model("courseProgress", courseProgressSchema)
