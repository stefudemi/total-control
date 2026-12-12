import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./App.css";
import Layout from "./layouts/Layout";
import Home from "./pages/Home.jsx";
import Turns from "./pages/Turns.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="/mis-turnos" element={<Turns />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
