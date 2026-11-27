import { useEffect, useRef, useState } from "react"
import { FiUpload, FiImage } from "react-icons/fi"
import { useDispatch, useSelector } from "react-redux"

import { updateDisplayPicture } from "../../../../services/operations/SettingsAPI"
import IconBtn from "../../../common/IconBtn"

export default function ChangeProfilePicture() {
  const { token } = useSelector((state) => state.auth)
  const { user } = useSelector((state) => state.profile)
  const dispatch = useDispatch()

  const [loading, setLoading] = useState(false)
  const [imageFile, setImageFile] = useState(null)
  const [previewSource, setPreviewSource] = useState(null)

  const fileInputRef = useRef(null)

  const handleClick = () => {
    fileInputRef.current.click()
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setImageFile(file)
      previewFile(file)
    }
  }

  const previewFile = (file) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onloadend = () => {
      setPreviewSource(reader.result)
    }
  }

  const handleFileUpload = () => {
    try {
      setLoading(true)
      const formData = new FormData()
      formData.append("displayPicture", imageFile)
      dispatch(updateDisplayPicture(token, formData)).then(() => {
        setLoading(false)
      })
    } catch (error) {
      console.log("ERROR MESSAGE - ", error.message)
      setLoading(false)
    }
  }

  useEffect(() => {
    if (imageFile) {
      previewFile(imageFile)
    }
  }, [imageFile])

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 rounded-2xl border border-richblack-700 bg-richblack-800/90 p-6 sm:p-8 backdrop-blur-md shadow-lg shadow-black/20">
      <div className="flex items-center gap-x-5">
        <div className="relative">
          <img
            src={previewSource || user?.image}
            alt={`profile-${user?.firstName}`}
            className="aspect-square w-18 sm:w-20 rounded-full object-cover ring-4 ring-richblack-700 shadow-md"
          />
        </div>

        <div className="space-y-1.5">
          <h2 className="text-lg font-semibold text-richblack-5">
            Profile Avatar
          </h2>
          <p className="text-xs text-richblack-300">
            JPG, PNG or GIF • Recommended size 400x400
          </p>
          <div className="flex flex-row items-center gap-3 pt-1">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept="image/png, image/gif, image/jpeg"
            />
            <button
              type="button"
              onClick={handleClick}
              disabled={loading}
              className="cursor-pointer rounded-lg border border-richblack-600 bg-richblack-700 px-4 py-2 text-xs font-semibold text-richblack-100 transition-colors hover:bg-richblack-600 hover:text-white"
            >
              Select Image
            </button>
            <IconBtn
              text={loading ? "Uploading..." : "Save Picture"}
              onclick={handleFileUpload}
              disabled={!imageFile || loading}
              customClasses="!py-2 !px-4 text-xs"
            >
              {!loading && <FiUpload className="text-sm" />}
            </IconBtn>
          </div>
        </div>
      </div>
    </div>
  )
}
