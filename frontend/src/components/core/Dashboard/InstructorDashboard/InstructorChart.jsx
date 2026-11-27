import { useMemo, useState } from "react"
import { Chart, registerables } from "chart.js"
import { Pie } from "react-chartjs-2"

Chart.register(...registerables)

const COLORS = [
  "#FFD60A",
  "#06D6A0",
  "#118AB2",
  "#A855F7",
  "#F97316",
  "#EC4899",
  "#14B8A6",
  "#EF4444",
  "#8B5CF6",
  "#3B82F6",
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
          borderColor: "#081421",
          borderWidth: 2,
          hoverOffset: 10,
        },
      ],
    }
  }, [chartCourses, currChart])

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: "#161D29",
        titleColor: "#F1F2FF",
        bodyColor: "#FFD60A",
        borderColor: "#2C333F",
        borderWidth: 1,
        padding: 12,
        cornerRadius: 8,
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
              : `Enrolled: ${value} students`
          },
        },
      },
    },
  }

  const hasData = chartData.datasets[0].data.some((value) => value > 0)

  return (
    <div className="flex flex-col gap-y-4">
      <div className="flex items-center justify-between border-b border-richblack-700/60 pb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-richblack-400">
          Distribution Metric
        </span>

        <div className="flex gap-2 rounded-xl bg-richblack-900 p-1 border border-richblack-700/80">
          <button
            type="button"
            onClick={() => setCurrChart("students")}
            className={`rounded-lg px-3.5 py-1 text-xs font-semibold transition-all ${
              currChart === "students"
                ? "bg-yellow-50 text-richblack-900 shadow-sm"
                : "text-richblack-300 hover:text-white"
            }`}
          >
            Students
          </button>

          <button
            type="button"
            onClick={() => setCurrChart("income")}
            className={`rounded-lg px-3.5 py-1 text-xs font-semibold transition-all ${
              currChart === "income"
                ? "bg-yellow-50 text-richblack-900 shadow-sm"
                : "text-richblack-300 hover:text-white"
            }`}
          >
            Income (₹)
          </button>
        </div>
      </div>

      {chartCourses.length === 0 ? (
        <div className="flex min-h-64 items-center justify-center text-center text-xs text-richblack-400">
          No course statistics available yet.
        </div>
      ) : !hasData ? (
        <div className="flex min-h-64 items-center justify-center text-center text-xs text-richblack-400">
          No {currChart === "students" ? "student" : "income"} metrics recorded yet.
        </div>
      ) : (
        <div className="py-2">
          <div className="relative mx-auto h-64 w-full max-w-sm">
            <Pie data={chartData} options={options} />
          </div>

          <p className="mt-3 text-center text-xs text-richblack-400">
            Hover over any chart segment to view detailed {currChart === "students" ? "students count" : "revenue generated"}.
          </p>
        </div>
      )}
    </div>
  )
}
