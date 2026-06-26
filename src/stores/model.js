// src/stores/auth.js
import { defineStore } from 'pinia'
import axios from '../axios'

export const useModelStore = defineStore('Model', {
  state: () => ({
    Models: []
  }),
  actions: {
    async doCreateModel(payload) {
      try {
        const response = await axios.post('/model-barangs', payload)
        this.Models.push(response.data.data)
        return response
      } catch (error) {
        console.error('Error creating model:', error.response?.data || error.message)
        throw new Error(error.response?.data?.message || 'Failed to create model')
      }
    },
    async fetchModel() {
      try {
        const response = await axios.get('/model-barangs')
        this.Models = response.data.data
      } catch (error) {
        throw new Error('Fetch Data Failed')
      }
    },
    async doUpdateModel(payload) {
      try {
        await axios.put(`/model-barangs/${payload.id}`, payload)

        const index = this.Models.findIndex((s) => s.id === payload.id)
        if (index !== -1) {
          this.Models[index] = { ...this.Models[index], ...payload }
        }

      } catch (error) {
        throw new Error('Update Data Failed')
      }
    },
    async doDeleteModel(payload) {
      try {
        await axios.delete(`/model-barangs/${payload}`)

        const index = this.Models.findIndex((s) => s.id === payload.id)
        if (index !== -1) {
          this.Models.splice(index, 1)
        }
      } catch (error) {
        throw new Error('Delete Data Failed')
      }
    }
  },
  getters: {}
})
