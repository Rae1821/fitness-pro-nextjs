import AppHeader from "@/components/nav/AppHeader";
import TabBar from "@/components/nav/TabBar";

// The frame around every signed-in screen: a slim header on top and, on
// phones, a tab bar at the bottom within thumb reach.
// `focused` hides the tab bar for one-task screens like logging a workout.
const AppShell = ({ children, focused = false }) => (
  <div className='flex min-h-dvh flex-col'>
    <a
      href='#main'
      className='sr-only z-50 rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4'
    >
      Skip to content
    </a>
    <AppHeader focused={focused} />
    <main
      id='main'
      className={`mx-auto w-full max-w-2xl flex-1 px-4 ${focused ? "" : "pb-28 md:pb-12"}`}
    >
      {children}
    </main>
    {!focused && <TabBar />}
  </div>
);

export default AppShell;
