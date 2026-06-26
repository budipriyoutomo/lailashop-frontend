// src/stores/auth.js
import { defineStore } from 'pinia'
import axios from '../axios'

export const useProductionStore = defineStore('Production', {
  state: () => ({
    Productions: []
  }),
  actions: {
    async doCreateProduction(payload) {
      try {
        const response = await axios.post('/production', payload)
        this.Productions.push(response.data.data)
        return response
      } catch (error) {
        console.error('Error creating production:', error.response?.data || error.message)
        throw new Error(error.response?.data?.message || 'Failed to create production')
      }
    },
    async fetchProduction() {
      try {
        const response = await axios.get('/production')
        this.Productions = response.data.data
      } catch (error) {
        throw new Error('Fetch Data Failed')
      }
    },
    async doUpdateProduction(payload) {
      try {
        await axios.put(`/production/${payload.id}`, payload)

        const index = this.Productions.findIndex((s) => s.id === payload.id)
        if (index !== -1) {
          this.Productions[index] = { ...this.Productions[index], ...payload }
        }

      } catch (error) {
        throw new Error('Update Data Failed')
      }
    },
    async doDeleteProduction(payload) {
      try {
        await axios.delete(`/production/${payload}`)

        const index = this.Productions.findIndex((s) => s.id === payload.id)
        if (index !== -1) {
          this.Productions.splice(index, 1)
        }
      } catch (error) {
        throw new Error('Delete Data Failed')
      }
    }
  },
  getters: {}
})
