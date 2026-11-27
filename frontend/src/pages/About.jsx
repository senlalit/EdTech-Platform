import React from "react"
import { FiCompass, FiTarget, FiAward, FiUsers, FiBookOpen } from "react-icons/fi"

import HighlightText from "../components/core/HomePage/HighlightText"
import BannerImage1 from "../assets/Images/aboutus1.webp"
import BannerImage2 from "../assets/Images/aboutus2.webp"
import BannerImage3 from "../assets/Images/aboutus3.webp"
import FoundingStory from "../assets/Images/FoundingStory.png"
import Quote from "../components/core/AboutPage/Quote"
import StatsComponent from "../components/core/AboutPage/Stats"
import LearningGrid from "../components/core/AboutPage/LearningGrid"
import ContactFormSection from "../components/core/AboutPage/ContactFormSection"
import ReviewSlider from "../components/common/ReviewSlider"
import Footer from "../components/common/Footer"

const About = () => {
  return (
    <div className="min-h-screen bg-richblack-900 text-richblack-25">
      {/* Section 1: Hero */}
      <section className="relative overflow-hidden border-b border-richblack-800 bg-gradient-to-b from-richblack-900 via-richblack-800 to-richblack-900 pt-16 pb-24">
        <div className="pointer-events-none absolute left-1/3 top-0 h-96 w-96 rounded-full bg-yellow-50/5 blur-3xl" />
        <div className="pointer-events-none absolute right-1/4 top-1/2 h-80 w-80 rounded-full bg-caribbeangreen-100/5 blur-3xl" />

        <div className="mx-auto flex max-w-maxContent flex-col items-center gap-8 px-4 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-yellow-50/20 bg-yellow-50/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-yellow-50">
            <FiAward /> About StudyNotion Academy
          </span>

          <h1 className="max-w-4xl text-3xl font-black leading-tight text-richblack-5 sm:text-5xl lg:text-6xl tracking-tight">
            Driving Innovation in Online Education for a{" "}
            <HighlightText text="Brighter Future" />
          </h1>

          <p className="max-w-3xl text-base leading-relaxed text-richblack-300 md:text-lg">
            StudyNotion is at the forefront of modern software and technical education. We empower developers, engineers, and creators worldwide with production-ready curriculums, interactive runtime environments, and personalized mentorship.
          </p>

          {/* Banner Images Asymmetrical Showcase */}
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3 max-w-5xl w-full">
            <div className="group overflow-hidden rounded-3xl border border-richblack-700/60 bg-richblack-800/40 p-2 backdrop-blur-sm transition-all duration-300 hover:-translate-y-2 hover:border-yellow-50/40 hover:shadow-2xl hover:shadow-yellow-50/10">
              <img
                src={BannerImage1}
                alt="Modern collaborative workspace"
                className="h-64 w-full rounded-2xl object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="group overflow-hidden rounded-3xl border border-richblack-700/60 bg-richblack-800/40 p-2 backdrop-blur-sm transition-all duration-300 hover:-translate-y-2 hover:border-caribbeangreen-100/40 hover:shadow-2xl hover:shadow-caribbeangreen-100/10 sm:-translate-y-4">
              <img
                src={BannerImage2}
                alt="Interactive developer learning"
                className="h-64 w-full rounded-2xl object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="group overflow-hidden rounded-3xl border border-richblack-700/60 bg-richblack-800/40 p-2 backdrop-blur-sm transition-all duration-300 hover:-translate-y-2 hover:border-yellow-50/40 hover:shadow-2xl hover:shadow-yellow-50/10">
              <img
                src={BannerImage3}
                alt="Graduation and industry mastery"
                className="h-64 w-full rounded-2xl object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Quote */}
      <section className="px-4">
        <Quote />
      </section>

      {/* Section 3: Founding Story, Vision & Mission */}
      <section className="mx-auto max-w-maxContent px-4 py-16 space-y-20">
        {/* Founding Story */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-caribbeangreen-200/30 bg-caribbeangreen-200/10 px-3 py-1 text-xs font-bold text-caribbeangreen-100">
              <FiBookOpen /> Origin Story
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-richblack-5 tracking-tight">
              Our Founding Story
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-richblack-300">
              Our e-learning platform was born out of a shared passion for transforming outdated educational models. It began with educators, senior software architects, and lifelong learners who recognized the massive gap between traditional classroom theory and actual engineering demands.
            </p>
            <p className="text-sm sm:text-base leading-relaxed text-richblack-300">
              We believed education should not be confined to physical walls or outdated quarterly syllabi. We envisioned an immersive, hyper-threaded ecosystem where anyone, anywhere could access premier instruction, practical codebase sandboxes, and direct mentorship.
            </p>
          </div>

          <div className="relative overflow-hidden rounded-3xl border border-richblack-800 bg-richblack-800/40 p-3 shadow-2xl backdrop-blur-md">
            <img
              src={FoundingStory}
              alt="StudyNotion founders vision"
              className="rounded-2xl w-full object-cover shadow-inner"
            />
          </div>
        </div>

        {/* Vision & Mission Split Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Vision */}
          <div className="rounded-3xl border border-richblack-800 bg-richblack-800/40 p-8 md:p-10 backdrop-blur-sm space-y-4 hover:border-yellow-50/30 transition-colors">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-yellow-50/10 text-yellow-50 text-2xl">
              <FiTarget />
            </div>
            <h3 className="text-2xl font-bold text-richblack-5">Our Vision</h3>
            <p className="text-sm leading-relaxed text-richblack-300">
              To build the world&apos;s most reliable technical training ground—empowering developers with real-world toolchains, clean architectural paradigms, and continuous lifelong mastery without gatekeeping.
            </p>
          </div>

          {/* Mission */}
          <div className="rounded-3xl border border-richblack-800 bg-richblack-800/40 p-8 md:p-10 backdrop-blur-sm space-y-4 hover:border-caribbeangreen-100/30 transition-colors">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-caribbeangreen-200/10 text-caribbeangreen-100 text-2xl">
              <FiCompass />
            </div>
            <h3 className="text-2xl font-bold text-richblack-5">Our Mission</h3>
            <p className="text-sm leading-relaxed text-richblack-300">
              We connect ambitious talent with battle-tested industry practitioners, fostering hands-on mastery through active code reviews, project-first courses, and vibrant global peer communities.
            </p>
          </div>
        </div>
      </section>

      {/* Section 4: Stats Component */}
      <StatsComponent />

      {/* Section 5: Learning Grid & Contact */}
      <section className="mx-auto max-w-maxContent px-4 py-20 space-y-24">
        <LearningGrid />
        <ContactFormSection />
      </section>

      {/* Section 6: Learner Reviews */}
      <section className="mx-auto max-w-maxContent px-4 pb-24 text-center">
        <div className="space-y-3 mb-10">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-yellow-50/20 bg-yellow-50/10 px-3 py-1 text-xs font-bold text-yellow-50">
            <FiUsers /> Verified Community
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-richblack-5">
            Reviews from Fellow Engineers
          </h2>
          <p className="text-sm text-richblack-400">
            See how developers accelerate their careers with StudyNotion.
          </p>
        </div>
        <ReviewSlider />
      </section>

      <Footer />
    </div>
  )
}

export default About
