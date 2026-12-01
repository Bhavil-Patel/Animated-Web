import { useState } from 'react';
import './App.css';
import Navbar from './Components/Navbar';
import Home from './Pages/Home';
import SixMoods from './Sections/SixMoods';

function App() {
  const [curtainDisappeared, setCurtainDisappeared] = useState(false);

  return (
    <div className="App">
      <Navbar hidden={curtainDisappeared} />
      <Home onCurtainDisappear={setCurtainDisappeared} />
      <SixMoods />
    </div>
  );
}

export default App;
