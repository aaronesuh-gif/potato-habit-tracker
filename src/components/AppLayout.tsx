import { Outlet } from 'react-router-dom'
import NavBar from './NavBar'

/** Page shell for the three tabbed screens: content plus the bottom nav. */
export default function AppLayout() {
  return (
    <>
      <div className="mx-auto max-w-[430px] pb-28">
        <Outlet />
      </div>
      <NavBar />
    </>
  )
}
