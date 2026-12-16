import { Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import ProtectedRoute from './components/ProtectedRoute'
import Calendar from './pages/Calendar'
import Login from './pages/Login'
import Me from './pages/Me'
import ResetPassword from './pages/ResetPassword'
import TaskEdit from './pages/TaskEdit'
import Tasks from './pages/Tasks'
import Today from './pages/Today'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Today />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/me" element={<Me />} />
        </Route>
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/tasks/new" element={<TaskEdit />} />
        <Route path="/tasks/:id" element={<TaskEdit />} />
      </Route>
    </Routes>
  )
}
