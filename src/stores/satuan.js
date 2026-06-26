// src/stores/auth.js
import { defineStore } from 'pinia'
import axios from '../axios'

export const useSatuanStore = defineStore('Satuan', {
  state: () => ({
    Satuans: []
  }),
  actions: {
    async doCreateSatuan(payload) {
      try {
        const response = await axios.post('/satuan-barangs', payload)
        this.Satuans.push(response.data.data)
        return response
      } catch (error) {
        console.error('Error creating satuan:', error.response?.data || error.message)
        throw new Error(error.response?.data?.message || 'Failed to create satuan')
      }
    },
    async fetchSatuan() {
      try {
        const response = await axios.get('/satuan-barangs')
        this.Satuans = response.data.data
      } catch (error) {
        throw new Error('Fetch Data Failed')
      }
    },
    async doUpdateSatuan(payload) {
      try {
        await axios.put(`/satuan-barangs/${payload.id}`, payload)

        const index = this.Satuans.findIndex((s) => s.id === payload.id)
        if (index !== -1) {
          this.Satuans[index] = { ...this.Satuans[index], ...payload }
        }

      } catch (error) {
        throw new Error('Update Data Failed')
      }
    },
    async doDeleteSatuan(payload) {
      try {
        await axios.delete(`/satuan-barangs/${payload}`)

        const index = this.Satuans.findIndex((s) => s.id === payload.id)
        if (index !== -1) {
          this.Satuans.splice(index, 1)
        }
      } catch (error) {
        throw new Error('Delete Data Failed')
      }
    }
  },
  getters: {}
})
