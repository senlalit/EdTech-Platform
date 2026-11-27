import React from "react"
import { Swiper, SwiperSlide } from "swiper/react"
import "swiper/css"
import "swiper/css/free-mode"
import "swiper/css/pagination"
import { FreeMode, Pagination } from "swiper/modules"

import CourseCard from "./Course_Card"

function Course_Slider({ Courses }) {
  return (
    <div>
      {Courses?.length ? (
        <Swiper
          slidesPerView={1}
          spaceBetween={24}
          loop={Courses.length > 3}
          freeMode={true}
          pagination={{
            clickable: true,
          }}
          modules={[FreeMode, Pagination]}
          breakpoints={{
            640: {
              slidesPerView: 2,
            },
            1024: {
              slidesPerView: 3,
            },
          }}
          className="pb-12"
        >
          {Courses.map((course, i) => (
            <SwiperSlide key={course._id || i}>
              <CourseCard course={course} Height="h-[220px]" />
            </SwiperSlide>
          ))}
        </Swiper>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-richblack-800 py-12 text-center">
          <p className="text-base font-semibold text-richblack-300">
            No courses available yet in this category.
          </p>
          <p className="text-xs text-richblack-500 mt-1">
            Check back soon as new cohorts launch weekly.
          </p>
        </div>
      )}
    </div>
  )
}

export default Course_Slider
