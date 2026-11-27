import React from 'react'
import HighlightText from '../HomePage/HighlightText'
import { FaQuoteLeft, FaQuoteRight } from 'react-icons/fa'

const Quote = () => {
  return (
    <div className="relative mx-auto my-12 max-w-5xl rounded-3xl border border-richblack-800 bg-richblack-800/40 p-8 md:p-12 text-center backdrop-blur-md shadow-2xl">
      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-40 w-80 rounded-full bg-yellow-50/5 blur-3xl" />
      <FaQuoteLeft className="mx-auto mb-4 text-3xl text-richblack-600 opacity-60" />
      <p className="text-xl md:text-3xl font-bold leading-relaxed text-richblack-100">
        We are passionate about revolutionizing the way humanity learns. Our platform
        <HighlightText text="combines runtime technology" />,
        <span className="text-caribbeangreen-100 font-extrabold"> industrial expertise</span>,
        and collaborative community to create an
        <span className="text-yellow-50 font-extrabold"> unparalleled educational experience</span>.
      </p>
      <FaQuoteRight className="mx-auto mt-4 text-3xl text-richblack-600 opacity-60" />
    </div>
  )
}

export default Quote
