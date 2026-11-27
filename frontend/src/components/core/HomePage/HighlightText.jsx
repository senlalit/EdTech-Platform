import React from 'react'

const HighlightText = ({ text }) => {
  return (
    <span className="bg-gradient-to-r from-yellow-50 via-yellow-25 to-caribbeangreen-100 bg-clip-text text-transparent font-extrabold">
      {" "}{text}{" "}
    </span>
  )
}

export default HighlightText
