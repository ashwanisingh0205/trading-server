const admission_highlight = async (req, res) => {
  return res.status(200).json({
    allTimeAdmissions: {
      total: 1247,
      change: 8.2,
      trend: "up" // "up" or "down"
    },
    categories: [
      {
        name: "Cash",
        icon: "lucide:wallet",
        count: 437,
        change: 5.5,
        trend: "up",
        color: "#10b981", // Green
        percentage: 35 // Percentage of total
      },
      {
        name: "ECHS",
        icon: "lucide:shield",
        count: 312,
        change: 3.2,
        trend: "up",
        color: "#ef4444", // Red
        percentage: 25
      },
      {
        name: "CGHS",
        icon: "lucide:badge",
        count: 248,
        change: 7.8,
        trend: "up",
        color: "#3b82f6", // Blue
        percentage: 19.9
      },
      {
        name: "Ayushman Bharat",
        icon: "lucide:heart-handshake",
        count: 150,
        change: 9.4,
        trend: "up",
        color: "#f97316", // Orange
        percentage: 12
      },
      {
        name: "Others",
        icon: "lucide:layers",
        count: 100,
        change: 0.8,
        trend: "down",
        color: "#a855f7", // Purple
        percentage: 8
      }
    ]
  });
};
export default admission_highlight;

