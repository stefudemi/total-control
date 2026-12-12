import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './App.css'
import { AuthProvider } from './auth/AuthContext'
import RutaProtegida from './auth/RutaProtegida'
import Layout from './layouts/Layout'
import Agenda from './pages/Agenda.jsx'
import Clientes from './pages/Clientes.jsx'
import Login from './pages/Login.jsx'
import Reservas from './pages/Reservas.jsx'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<RutaProtegida />}>
            <Route element={<Layout />}>
              <Route index element={<Agenda />} />
              <Route path="reservas" element={<Reservas />} />
              <Route path="clientes" element={<Clientes />} />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
