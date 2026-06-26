// src/stores/auth.js
import { defineStore } from 'pinia'
import axios from '../axios'

export const useBarangStore = defineStore('Barang', {
  state: () => ({
    Barangs: [],
    error: null,
    success: false,
    loading: false,
  }),
  actions: {
    async doCreateBarang(payload) {
      this.loading = true
      this.error = null
      this.success = false
      try {
        const response = await axios.post('/barangs', payload)
        this.success = true
        this.Barangs.push(response.data.data)
        return response
      } catch (error) {
        this.error = error.response?.data?.message || 'Gagal menyimpan Pemasok'
        throw error
      }
    },
    async fetchBarang() {
      try {
        const response = await axios.get('/barangs')
        this.Barangs = response.data.data
      } catch (error) {
        throw new Error('Fetch Data Failed')
      }
    },
    async fetchBarangbyJenis(jenis) {
      try {
        const response = await axios.get(`/barangs/jenis/${jenis}`)
        this.Barangs = response.data.data
      } catch (error) {
        throw new Error('Fetch Data Failed')
      }
    },
    async doUpdateBarang(payload) {
      try {
        await axios.put(`/barangs/${payload.id}`, payload)

        const index = this.Barangs.findIndex((s) => s.id === payload.id)
        if (index !== -1) {
          this.Barangs[index] = { ...this.Barangs[index], ...payload }
        }

      } catch (error) {
        throw new Error('Update Data Failed')
      }
    },
    async doDeleteBarang(payload) {
      try {
        await axios.delete(`/barangs/${payload}`)

        const index = this.Barangs.findIndex((s) => s.id === payload.id)
        if (index !== -1) {
          this.Barangs.splice(index, 1)
        }
      } catch (error) {
        throw new Error('Delete Data Failed')
      }
    }
  },
  getters: {
    getHargaListById: (state) => (id) => {
        const barang = state.Barangs.find((b) => b.id === id)
        if (!barang) return []

        return [
            { label: `Harga 1 - ${barang.harga_jual}`, value: barang.harga_jual },
            { label: `Harga 2 - ${barang.harga_jual2}`, value: barang.harga_jual2 },
            { label: `Harga 3 - ${barang.harga_jual3}`, value: barang.harga_jual3 }
        ].filter((h) => h.value != null)
    },
    getBarangById: (state) => (id) => {
      return state.Barangs.find((barang) => barang.id === id)
    },
    getBarangJenis: (state) => {
    return (jenisList) =>
        state.Barangs.filter((barang) =>
        jenisList.includes(barang.jenis?.id)
        );
    }


  }
})
