// src/stores/auth.js
import { defineStore } from 'pinia'
import axios from '../axios'

import router from '../router'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: localStorage.getItem('token') || null
  }),
  actions: {
    async login(credentials) {
      try {
        const response = await axios.post('/login', credentials)
        this.token = response.data.data.token

        localStorage.setItem('token', this.token)
        axios.defaults.headers.common['Authorization'] = `Bearer ${this.token}`
        await this.fetchUser()

        return response
      } catch (error) {
        throw new Error(error.response?.data?.message || 'Login failed')
      }
    },

    async register(credentials) {
      try {
        const response = await axios.post('/register', credentials)
        this.token = response.data.data.token
        this.user = response.data.data.user

        localStorage.setItem('token', this.token)
      } catch (error) {
        throw new Error('Registration failed')
      }
    },
    async logout() {
      this.token = null
      this.user = null

      localStorage.removeItem('token')
      delete axios.defaults.headers.common['Authorization']
      router.push('/auth/login')
    },

    async fetchUser() {
      try {
        const res = await axios.get('/me')
        this.user = res.data.data
      } catch (err) {
        this.logout()
      }
    },

    init() {
      const token = localStorage.getItem('token')
      if (token) {
        this.token = token
        this.fetchUser()
        axios.defaults.headers.common['Authorization'] = `Bearer ${this.token}`
      }
    }
  },
  getters: {
    isAuthenticated: (state) => !!state.token,
    isAdmin: (state) => state.user?.role === 'admin',
    isSuperAdmin: (state) => state.user?.role === 'superadmin',
    isUser: (state) => state.user?.role === 'user'
  }
})
