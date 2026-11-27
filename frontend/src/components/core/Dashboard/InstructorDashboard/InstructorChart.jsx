import { useMemo, useState } from "react"
import { Chart, registerables } from "chart.js"
import { Pie } from "react-chartjs-2"

Chart.register(...registerables)

const COLORS = [
  "#FFD60A",
  "#3B82F6",
  "#22C55E",
  "#A855F7",
  "#F97316",
  "#EC4899",
  "#14B8A6",
  "#EF4444",
  "#8B5CF6",
  "#06B6D4",
]

export default function InstructorChart({ courses = [] }) {
  const [currChart, setCurrChart] = useState("students")

  const validCourses = Array.isArray(courses) ? courses : []

  const chartCourses = useMemo(
    () =>
      validCourses.map((course, index) => ({
        ...course,
        chartLabel: course.courseName || `Course ${index + 1}`,
      })),
    [validCourses]
  )

  const chartData = useMemo(() => {
    const isStudentsChart = currChart === "students"

    return {
      labels: chartCourses.map((course) => course.chartLabel),
      datasets: [
        {
          label: isStudentsChart ? "Students" : "Income (₹)",
          data: chartCourses.map((course) =>
            Math.max(
              0,
              Number(
                isStudentsChart
                  ? course.totalStudentsEnrolled
                  : course.totalAmountGenerated
              ) || 0
            )
          ),
          backgroundColor: chartCourses.map(
            (_, index) => COLORS[index % COLORS.length]
          ),
          borderColor: "#161D29",
          borderWidth: 2,
          hoverOffset: 8,
        },
      ],
    }
  }, [chartCourses, currChart])

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      // Hide the crowded legend.
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          title(items) {
            const index = items[0]?.dataIndex
            if (index == null) return ""
            const course = chartCourses[index]
            return course?.courseName || `Course ${index + 1}`
          },
          label(context) {
            const value = Number(context.raw) || 0

            return currChart === "income"
              ? `Income: ₹${value.toLocaleString("en-IN")}`
              : `Students: ${value}`
          },
        },
      },
    },
  }

  const hasData = chartData.datasets[0].data.some((value) => value > 0)

  return (
    <div className="flex flex-col gap-y-4 rounded-md bg-richblack-800 p-4 sm:p-6">
      <p className="text-lg font-bold text-richblack-5">Visualize</p>

      <div className="flex gap-3 font-semibold">
        <button
          type="button"
          onClick={() => setCurrChart("students")}
          className={`rounded-sm px-3 py-2 transition-all ${
            currChart === "students"
              ? "bg-richblack-700 text-yellow-50"
              : "text-yellow-400 hover:bg-richblack-700"
          }`}
        >
          Students
        </button>

        <button
          type="button"
          onClick={() => setCurrChart("income")}
          className={`rounded-sm px-3 py-2 transition-all ${
            currChart === "income"
              ? "bg-richblack-700 text-yellow-50"
              : "text-yellow-400 hover:bg-richblack-700"
          }`}
        >
          Income
        </button>
      </div>

      {chartCourses.length === 0 ? (
        <div className="flex min-h-64 items-center justify-center text-center text-richblack-300">
          No course statistics available yet.
        </div>
      ) : !hasData ? (
        <div className="flex min-h-64 items-center justify-center text-center text-richblack-300">
          No {currChart === "students" ? "student" : "income"} data available yet.
        </div>
      ) : (
        <>
          <div className="relative mx-auto h-80 w-full max-w-md">
            <Pie data={chartData} options={options} />
          </div>

          <p className="text-center text-sm text-richblack-300">
            Hover over a chart section to see its course name and{" "}
            {currChart === "students" ? "student count" : "income"}.
          </p>
        </>
      )}
    </div>
  )
}
