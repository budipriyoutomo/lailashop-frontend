// src/stores/auth.js
import { defineStore } from 'pinia'
import axios from '../axios'

export const useDashboardStore = defineStore('Dashboard', {
  state: () => ({
    Dashboards: [],
    loading: false,
    error: null,
    success: false,
  }),
  actions: {
    async fetchDashboardData() {
      try {
        const response = await axios.get('/dashboard')
        this.Dashboards = response.data
        this.loading = false
        this.success = true
      } catch (error) {
        throw new Error('Fetch Data Failed')
      }
    },

  },
  getters: {}
})
