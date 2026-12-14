// Lets you add Fitness Pro to your phone's home screen and open it
// full-screen like an app
export default function manifest() {
  return {
    name: "Fitness Pro",
    short_name: "Fitness Pro",
    description: "Log a workout in seconds and watch your progress add up.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#0d0d12",
    theme_color: "#0d0d12",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
