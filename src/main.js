import { createApp, h } from 'vue'
import { createPinia } from 'pinia'
import { useAuthStore } from './stores/auth';
import App from './App.vue'
import router from './router'

import PrimeVue from 'primevue/config'

import ToastService from 'primevue/toastservice'
import Button from 'primevue/button' 

import '@/assets/styles.scss'
import axios from 'axios';

import { registerSW } from 'virtual:pwa-register'

const app = createApp(App)


app.use(PrimeVue, { ripple: true })
app.use(createPinia())
app.use(router)
app.use(ToastService)

const authStore = useAuthStore()
authStore.init()

axios.interceptors.request.use((config) => {
    const token = authStore.token
        if (token) {
            config.headers.Authorization = `Bearer ${token}`
            axios.defaults.headers.common['Authorization'] = `Bearer ${authStore.token}`
        }
        return config
    }, (error) => {
    return Promise.reject(error)
}
);
 
// 👉 Panggil register service worker
registerSW({
  immediate: true, // langsung aktif setelah update
  onNeedRefresh() {
    app.config.globalProperties.$toast.add({
      severity: 'info',
      summary: 'Update Tersedia',
      life: 10000,
      closable: false, 
      content: () =>
        h('div', { class: 'flex align-items-center gap-2' }, [
          h('span', null, 'Versi baru aplikasi tersedia.'),
          h(Button, {
            label: 'Refresh',
            size: 'small',
            severity: 'info',
            onClick: () => window.location.reload()
          })
        ])
    })
  },
  onOfflineReady() {
    app.config.globalProperties.$toast.add({
      severity: 'success',
      summary: 'Offline Ready',
      detail: 'Aplikasi siap digunakan secara offline.',
      life: 4000
    })
  },
})


// eslint-disable-next-line vue/multi-word-component-names
app.mount('#app')
