import AppNavigation from './AppNavigation'

export default function DashboardLayout({ children }) {
  return (
    <div className="dashboard-shell">
      <AppNavigation />
      <main className="dashboard-main">{children}</main>
      <footer className="dashboard-footer">CareLoop · A little more support, every step of the way.</footer>
    </div>
  )
}
