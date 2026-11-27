
import { useEffect, useState } from "react"
import ReactStars from "react-rating-stars-component"
import { Swiper, SwiperSlide } from "swiper/react"
import { Autoplay, FreeMode, Pagination } from "swiper/modules"
import { FaStar } from "react-icons/fa"

import "swiper/css"
import "swiper/css/free-mode"
import "swiper/css/pagination"
import "../../App.css"

import { apiConnector } from "../../services/apiconnector"
import { ratingsEndpoints } from "../../services/apis"

function ReviewSlider() {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const truncateWords = 15

  useEffect(() => {
    let active = true

    const fetchReviews = async () => {
      try {
        const { data } = await apiConnector(
          "GET",
          ratingsEndpoints.REVIEWS_DETAILS_API
        )

        if (active && data?.success && Array.isArray(data.data)) {
          setReviews(data.data)
        }
      } catch (error) {
        console.error("FETCH REVIEWS ERROR:", error)
      } finally {
        if (active) setLoading(false)
      }
    }

    fetchReviews()

    return () => {
      active = false
    }
  }, [])

  if (loading || reviews.length === 0) return null

  return (
    <div className="my-[50px] w-full min-w-0 text-white">
      <div className="mx-auto w-full max-w-maxContentTab lg:max-w-maxContent">
        <Swiper
          slidesPerView={1}
          spaceBetween={20}
          loop={reviews.length > 4}
          freeMode
          autoplay={{
            delay: 2500,
            disableOnInteraction: false,
          }}
          pagination={{ clickable: true }}
          modules={[FreeMode, Pagination, Autoplay]}
          className="review-swiper w-full"
          breakpoints={{
            640: { slidesPerView: 2, spaceBetween: 20 },
            1024: { slidesPerView: 3, spaceBetween: 24 },
            1280: { slidesPerView: 4, spaceBetween: 25 },
          }}
        >
          {reviews.map((review) => {
            const reviewText = review?.review || ""
            const words = reviewText.split(/\s+/)

            const displayReview =
              words.length > truncateWords
                ? `${words.slice(0, truncateWords).join(" ")} ...`
                : reviewText

            return (
              <SwiperSlide key={review._id} className="h-auto">
                <div className="flex min-h-[200px] w-full flex-col justify-between rounded-2xl border border-richblack-700 bg-richblack-800/90 p-5 text-sm text-richblack-25 shadow-lg backdrop-blur-md transition-all hover:border-richblack-600">
                  <div>
                    <div className="flex min-w-0 items-center gap-3 mb-3">
                      <img
                        src={
                          review?.user?.image ||
                          `https://api.dicebear.com/5.x/initials/svg?seed=${encodeURIComponent(
                            `${review?.user?.firstName || ""} ${review?.user?.lastName || ""}`.trim() || "Student"
                          )}`
                        }
                        alt="Student profile"
                        className="h-10 w-10 shrink-0 rounded-full object-cover ring-1 ring-richblack-600"
                      />

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-semibold text-richblack-5">
                          {`${review?.user?.firstName || ""} ${review?.user?.lastName || ""}`.trim() || "Student"}
                        </h3>

                        <p className="truncate text-xs text-richblack-300">
                          {review?.course?.courseName || "Course"}
                        </p>
                      </div>
                    </div>

                    <p className="break-words leading-relaxed text-xs text-richblack-100 italic line-clamp-3">
                      &quot;{displayReview}&quot;
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-richblack-700/60 pt-3">
                    <div className="flex items-center gap-1.5">
                      <ReactStars
                        count={5}
                        value={Number(review?.rating) || 0}
                        size={16}
                        edit={false}
                        activeColor="#ffd700"
                        emptyIcon={<FaStar />}
                        fullIcon={<FaStar />}
                      />
                    </div>
                    <span className="text-xs font-bold text-yellow-50">
                      {Number(review?.rating || 0).toFixed(1)}
                    </span>
                  </div>
                </div>
              </SwiperSlide>
            )
          })}
        </Swiper>
      </div>
    </div>
  )
}

export default ReviewSlider
