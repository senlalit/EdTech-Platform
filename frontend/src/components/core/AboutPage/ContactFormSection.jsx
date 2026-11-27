import React from "react"
import ContactUsForm from "../../ContactPage/ContactUsForm"
import { FiMail } from "react-icons/fi"

const ContactFormSection = () => {
  return (
    <div className="mx-auto w-full max-w-3xl rounded-3xl border border-richblack-800 bg-richblack-800/50 p-8 md:p-12 backdrop-blur-md shadow-2xl">
      <div className="text-center space-y-2 mb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-yellow-50/20 bg-yellow-50/10 px-3 py-1 text-xs font-bold text-yellow-50">
          <FiMail /> Direct Inquiries
        </div>
        <h2 className="text-3xl font-black text-richblack-5">
          Get in Touch With Our Team
        </h2>
        <p className="text-sm text-richblack-300 max-w-lg mx-auto">
          Have questions about our curriculums, enterprise tracks, or mentorship? Fill out the form and our team will get back to you within 24 hours.
        </p>
      </div>

      <ContactUsForm />
    </div>
  )
}

export default ContactFormSection
