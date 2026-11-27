export const getYouTubeEmbedUrl = (url) => {
  if (!url || typeof url !== "string") return null
  const trimmed = url.trim()
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/
  const match = trimmed.match(regExp)
  if (match && match[2].length === 11) {
    return `https://www.youtube-nocookie.com/embed/${match[2]}?autoplay=1&rel=0&modestbranding=1&enablejsapi=1`
  }
  if (trimmed.includes("youtube.com/embed/")) {
    return trimmed
  }
  return null
}

export const isYouTubeUrl = (url) => {
  return Boolean(getYouTubeEmbedUrl(url))
}
