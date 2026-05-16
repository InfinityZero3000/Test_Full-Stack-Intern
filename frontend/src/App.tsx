import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<div>Welcome to React</div>} />
      </Routes>
      <ToastContainer position='bottom-right' />
    </BrowserRouter>
  );
}

export default App;
