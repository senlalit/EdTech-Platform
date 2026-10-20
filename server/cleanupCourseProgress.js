
require("dotenv").config()

const mongoose = require("mongoose")
const User = require("./models/User")
const CourseProgress = require("./models/CourseProgress")

async function cleanup() {
  await mongoose.connect(process.env.MONGODB_URL)
  console.log("Connected to MongoDB")

  const userId = new mongoose.Types.ObjectId(
    "6acc7e925d6917f5d141efec"
  )

  const courseID = new mongoose.Types.ObjectId(
    "6ac88a7bd602d25df8ffc56c"
  )

  const keepId = new mongoose.Types.ObjectId(
    "6ad231521bd4c6bcb7474203"
  )

  const duplicateId = new mongoose.Types.ObjectId(
    "6ad3411b170a8d6dd9bf58a8"
  )

  const records = await CourseProgress.collection
    .find({
      userId,
      courseID,
      _id: { $in: [keepId, duplicateId] },
    })
    .toArray()

  if (records.length !== 2) {
    throw new Error(
      `Expected 2 matching records, found ${records.length}. No cleanup performed.`
    )
  }

  // Preserve completed videos from both records.
  const completedVideos = [
    ...new Set(
      records.flatMap((record) =>
        (record.completedVideos || []).map((id) => id.toString())
      )
    ),
  ].map((id) => new mongoose.Types.ObjectId(id))

  await CourseProgress.collection.updateOne(
    { _id: keepId, userId, courseID },
    { $set: { completedVideos } }
  )

  // Remove duplicate reference from the student.
  await User.updateOne(
    { _id: userId },
    { $pull: { courseProgress: duplicateId } }
  )

  // Ensure the retained record is referenced.
  await User.updateOne(
    { _id: userId },
    { $addToSet: { courseProgress: keepId } }
  )

  // Delete only the confirmed duplicate.
  await CourseProgress.collection.deleteOne({
    _id: duplicateId,
    userId,
    courseID,
  })

  const remaining = await CourseProgress.collection.countDocuments({
    userId,
    courseID,
  })

  if (remaining !== 1) {
    throw new Error(
      `Cleanup ran, but ${remaining} records remain. Do not create the index yet.`
    )
  }

  await CourseProgress.collection.createIndex(
    { userId: 1, courseID: 1 },
    { unique: true }
  )

  console.log("SUCCESS: Duplicate removed.")
  console.log("One progress record remains for this student and course.")
  console.log("Unique index created.")
}

cleanup()
  .catch((error) => {
    console.error("Cleanup failed:", error)
    process.exitCode = 1
  })
  .finally(async () => {
    await mongoose.disconnect()
  })
