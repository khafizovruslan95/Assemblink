import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { fetchCsrfToken } from './api/auth';

import Header from './pages/Header/Header';
import Homepage from './pages/Homepage/Homepage';
import Workshop from './pages/Workshop/Workshop';
import Basket from './pages/Basket/Basket';
import ProfileUser from './pages/Profile/Profile_user';
import ProfileCompany from './pages/Profile/Profile_company';
import News from './pages/News/News';
import Community from './pages/Community/Community';
import Trading from './pages/Trading/Trading';
import Chat from './pages/Chat/Chat';
import Settings from './pages/Settings/Settings';
import WorkingGroups from './pages/WorkingGroups/WorkingGroups';

// РРјРїРѕСЂС‚ СЃС‚СЂР°РЅРёС†С‹ С‚РѕРІР°СЂР° (3D-РјРѕРґРµР»Рё)
import ProductPage3d from './pages/Product_page/3d_product_page';

// РРјРїРѕСЂС‚ СЃС‚СЂР°РЅРёС†С‹ РїСЂРѕРµРєС‚Р°
import Project from './pages/Project/Project';

function App() {
  useEffect(() => {
    fetchCsrfToken()
      .then(() => console.log('CSRF-С‚РѕРєРµРЅ РїРѕР»СѓС‡РµРЅ РїСЂРё СЃС‚Р°СЂС‚Рµ'))
      .catch(err => console.error('РћС€РёР±РєР° РїРѕР»СѓС‡РµРЅРёСЏ CSRF-С‚РѕРєРµРЅР°:', err));
  }, []);

  return (
    <BrowserRouter>
      <Header />
      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/workshop" element={<Workshop />} />
        <Route path="/basket" element={<Basket />} />
        <Route path="/profile/:userId" element={<ProfileUser />} />
        <Route path="/company" element={<ProfileCompany />} />
        <Route path="/news" element={<News />} />
        <Route path="/community" element={<Community />} />
        <Route path="/trading" element={<Trading />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/workgroups" element={<WorkingGroups />} />
        
        <Route path="/product/:id" element={<ProductPage3d />} />
        
        {/* Р РѕСѓС‚ СЃС‚СЂР°РЅРёС†С‹ РїСЂРѕРµРєС‚Р° */}
        <Route path="/project/:id" element={<Project />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;




