import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import { DataProvider } from './data/DataContext'
import { BuildProvider } from './build/BuildContext'
import './index.css'

// HashRouter keeps deep links working on static hosts (GitHub Pages / Netlify)
// without extra server config, and plays nicely under a /outfit/ base path.
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <DataProvider>
        <BuildProvider>
          <App />
        </BuildProvider>
      </DataProvider>
    </HashRouter>
  </React.StrictMode>,
)
