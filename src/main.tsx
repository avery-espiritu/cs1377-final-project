import React from 'react'
import type { ComponentType } from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

const root = ReactDOM.createRoot(document.getElementById('root')!)
const render = (Page: ComponentType) =>
  root.render(
    <React.StrictMode>
      <Page />
    </React.StrictMode>,
  )

if (import.meta.env.DEV && location.pathname === '/dev') import('./dev/DevPage.tsx').then(module => render(module.default))
else render(App)
