import { createRoot } from 'react-dom/client'
import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/600.css'
import '@fontsource/be-vietnam-pro/700.css'
import '@fontsource/lora/700.css'
import '../styles/app.css'
import App from './App'
import { load } from '../data/sync/store'

const root = createRoot(document.getElementById('root')!)
function boot() {
  root.render(
    <div className="loading">
      <img width={66} src="/bowl.svg" alt="" />
      Đang dọn mâm…
    </div>,
  )
  load()
    .then((menu) => root.render(<App {...menu} />))
    .catch(() => {
      root.render(
        <div className="loading">
          Chưa kết nối được với bếp.<button onClick={boot}>Thử lại</button>
        </div>,
      )
    })
}
boot()
