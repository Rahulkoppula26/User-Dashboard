import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Header from './Components/Header';
import UserList from './Components/UserList';
import UserForm from './Components/UserForm';
import UserDetails from './Components/UserDetails';

function App() {
  return (
    <Router>
      <Header />
      <Routes>
        <Route path="/" element={<UserList />} />
        <Route path="/add" element={<UserForm />} />
        <Route path="/edit/:id" element={<UserForm />} />
        <Route path="/user/:id" element={<UserDetails />} />
      </Routes>
      <ToastContainer />
    </Router>
  );
}

export default App;
