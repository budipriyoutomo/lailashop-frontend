// src/axios.js
import axios from 'axios'
import { useAuthStore } from '@/stores/auth'
import router from './router'

console.log('API URL:', import.meta.env.VITE_API_URL)
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL, // Replace with  your API URL

  //baseURL: 'backend/public/index.php/api'
})



// Add request interceptor to add the token to the headers
axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
    config.headers['X-Access-Token'] = `Bearer ${token}`;
  }
  return config
})

axiosInstance.interceptors.response.use(
  response => response,
  error => {
    if (error.response && error.response.status === 401) {

      const authStore = useAuthStore()
      authStore.logout()

      if (router.currentRoute.value.name !== 'Login') {
        router.push({ name: 'Login' })
      }
    }

    return Promise.reject(error)
  }
)


export default axiosInstance
