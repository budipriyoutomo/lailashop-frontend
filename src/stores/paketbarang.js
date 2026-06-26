// src/stores/auth.js
import { defineStore } from 'pinia'
import axios from '../axios'

export const usePaketBarangStore = defineStore('PaketBarang', {
  state: () => ({
    PaketBarangs: [],
    Paket:[]
  }),
  actions: {
    async doCreatePaketBarang(payload) {
      try {
        const response = await axios.post('/paket-barangs', payload)
        this.PaketBarangs.push(response.data.data)
        return response
      } catch (error) {
        console.error('Error creating paket:', error.response?.data || error.message)
        throw new Error(error.response?.data?.message || 'Failed to create paket')
      }
    },
    async fetchPaketBarang() {
      try {
        const response = await axios.get('/paket-barangs')
        this.PaketBarangs = []
        this.PaketBarangs = response.data.data
      } catch (error) {
        throw new Error('Fetch Data Failed')
      }
    },
    async fetchPaketById(id) {
      try {
        const response = await axios.get(`/paket-barangs/${id}`)
        return response.data.data
      } catch (error) {
        throw new Error('Fetch Data Failed')
      }
    },
    async fetchPaket() {
      try {
        const response = await axios.get(`/paket`)
        this.Paket = response.data.data
      } catch (error) {
        throw new Error('Fetch Data Failed')
      }
    },
    async doUpdatePaketBarang(payload) {
      try {
        await axios.put(`/paket-barangs/${payload.id}`, payload)

        const index = this.PaketBarangs.findIndex((s) => s.id === payload.id)
        if (index !== -1) {
          this.PaketBarangs[index] = { ...this.PaketBarangs[index], ...payload }
        }

      } catch (error) {
        throw new Error('Update Data Failed')
      }
    },
    async doDeletePaketBarang(payload) {
      try {
        await axios.delete(`/paket-barangs/${payload}`)

        const index = this.PaketBarangs.findIndex((s) => s.id === payload.id)
        if (index !== -1) {
          this.PaketBarangs.splice(index, 1)
        }
      } catch (error) {
        throw new Error('Delete Data Failed')
      }
    }
  },
  getters: {
    getPaketBarangById: (state) => (id) => {

      return state.PaketBarangs.find((paket) => paket.id === id)
    },
    getPaketById: (state) => (id) => {
         const barang = state.Paket.find((b) => b.id === id)
        if (!barang) return []

        return [
            { label: `Harga 1 - ${barang.harga_jual}`, value: barang.harga_jual },
            { label: `Harga 2 - ${barang.harga_jual2}`, value: barang.harga_jual2 },
        ].filter((h) => h.value != null)

    }
  }
})
