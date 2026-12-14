import AppShell from "@/components/nav/AppShell";

// Logging is a one-task screen, so the tab bar steps aside for the save bar
const Layout = ({ children }) => <AppShell focused>{children}</AppShell>;

export default Layout;
