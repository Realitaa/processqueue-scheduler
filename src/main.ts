import './assets/main.css'
import 'temml/dist/Temml-Local.css'

import { createApp } from 'vue'
import App from './App.vue'
import { i18n } from './locales/i18n'

createApp(App).use(i18n).mount('#app')
