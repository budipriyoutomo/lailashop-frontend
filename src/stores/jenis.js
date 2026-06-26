// src/stores/auth.js
import { defineStore } from 'pinia'
import axios from '../axios'

export const useJenisStore = defineStore('Jenis', {
  state: () => ({
    Jeniss: []
  }),
  actions: {
    async doCreateJenis(payload) {
      try {
        const response = await axios.post('/jenis-barangs', payload)
        this.Jeniss.push(response.data.data)
        return response
      } catch (error) {
        console.error('Error creating jenis:', error.response?.data || error.message)
        throw new Error(error.response?.data?.message || 'Failed to create jenis')
      }
    },
    async fetchJenis() {
      try {
        const response = await axios.get('/jenis-barangs')
        this.Jeniss = response.data.data
      } catch (error) {
        throw new Error('Fetch Data Failed')
      }
    },
    async doUpdateJenis(payload) {
      try {
        await axios.put(`/jenis-barangs/${payload.id}`, payload)

        const index = this.Jeniss.findIndex((s) => s.id === payload.id)
        if (index !== -1) {
          this.Jeniss[index] = { ...this.Jeniss[index], ...payload }
        }

      } catch (error) {
        throw new Error('Update Data Failed')
      }
    },
    async doDeleteJenis(payload) {
      try {
        await axios.delete(`/jenis-barangs/${payload}`)

        const index = this.Jeniss.findIndex((s) => s.id === payload.id)
        if (index !== -1) {
          this.Jeniss.splice(index, 1)
        }
      } catch (error) {
        throw new Error('Delete Data Failed')
      }
    }
  },
  getters: {}
})
