import { FiTrash2, FiAlertTriangle } from "react-icons/fi"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { useState } from "react"

import { deleteProfile } from "../../../../services/operations/SettingsAPI"
import ConfirmationModal from "../../../common/ConfirmationModal"

export default function DeleteAccount() {
  const { token } = useSelector((state) => state.auth)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [confirmationModal, setConfirmationModal] = useState(null)

  async function handleDeleteAccount() {
    try {
      dispatch(deleteProfile(token, navigate))
    } catch (error) {
      console.log("ERROR MESSAGE - ", error.message)
    }
  }

  return (
    <>
      <div className="flex flex-col sm:flex-row gap-5 rounded-2xl border border-pink-700/50 bg-pink-900/20 p-6 sm:p-8 backdrop-blur-md shadow-lg">
        <div className="flex aspect-square h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-pink-700/40 text-pink-200 ring-1 ring-pink-500/40">
          <FiTrash2 className="text-2xl" />
        </div>

        <div className="flex flex-col space-y-2">
          <div className="flex items-center gap-2">
            <FiAlertTriangle className="text-pink-300" />
            <h2 className="text-lg font-semibold text-pink-50">
              Danger Zone: Delete Account
            </h2>
          </div>

          <p className="max-w-xl text-xs sm:text-sm leading-relaxed text-pink-200/80">
            Deleting your account is permanent. All course enrollment records, progress telemetry, certificates, and purchased materials will be permanently purged and cannot be recovered.
          </p>

          <div className="pt-2">
            <button
              type="button"
              className="cursor-pointer rounded-lg border border-pink-500/50 bg-pink-600/20 px-4 py-2 text-xs font-semibold text-pink-200 transition-colors hover:bg-pink-600/40 hover:text-white"
              onClick={() =>
                setConfirmationModal({
                  text1: "Permanently Delete Account?",
                  text2: "This action cannot be undone. All your data and enrolled courses will be lost forever.",
                  btn1Text: "Delete Account",
                  btn2Text: "Cancel",
                  btn1Handler: handleDeleteAccount,
                  btn2Handler: () => setConfirmationModal(null),
                })
              }
            >
              I want to delete my account
            </button>
          </div>
        </div>
      </div>

      {confirmationModal && (
        <ConfirmationModal modalData={confirmationModal} />
      )}
    </>
  )
}
