import { useState } from 'react';
import './App.css';
import Navbar from './Component/Navbar';
import Home from './Pages/Home';

function App() {
  const [curtainDisappeared, setCurtainDisappeared] = useState(false);

  return (
    <div className="App">
      <Navbar hidden={curtainDisappeared} />
      <Home onCurtainDisappear={setCurtainDisappeared} />
    </div>
  );
}

export default App;
