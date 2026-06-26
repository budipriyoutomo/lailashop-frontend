// src/stores/auth.js
import { defineStore } from 'pinia'
import axios from '../axios'

export const useSupplierStore = defineStore('Supplier', {
  state: () => ({
    Suppliers: [],
    error: null,
    success: false,
    loading: false,
  }),
  actions: {
    async doCreateSupplier(payload) {
      this.loading = true
      this.error = null
      this.success = false
      try {
        const response = await axios.post('/suppliers', payload)
        this.success = true
        this.Suppliers.push(response.data.data)
        return response
      } catch (err) {
        this.error = err.response?.data?.message || 'Gagal menyimpan Pemasok'
        throw err
      }finally {
        this.loading = false
      }
    },
    async fetchSupplier() {
      this.loading = true
      this.error = null
      this.success = false
      try {
        const response = await axios.get('/suppliers')
        this.success = true
        this.Suppliers = response.data.data
      } catch (error) {
        this.error = error.response?.data?.message || 'Gagal mengambil data Pemasok'
        throw error
      } finally {
        this.loading = false
      }
    },
    async doUpdateSupplier(payload) {
        this.loading = true
        this.error = null
        this.success = false
      try {
         await axios.put(`/suppliers/${payload.id}`, payload)
         this.success = true
         const index = this.Suppliers.findIndex((s) => s.id === payload.id)
         if (index !== -1) {
           this.Suppliers[index] = { ...this.Suppliers[index], ...payload }
         }

      } catch (error) {
        this.error = error.response?.data?.message || 'Gagal memperbarui Pemasok'
        throw error
      } finally {
        this.loading = false
      }
    },
    async doDeleteSupplier(payload) {
        this.loading = true
        this.error = null
        this.success = false
      try {
        await axios.delete(`/suppliers/${payload}`)
        this.success = true
        const index = this.Suppliers.findIndex((s) => s.id === payload.id)
        if (index !== -1) {
          this.Suppliers.splice(index, 1)
        }
      } catch (error) {
        this.error = error.response?.data?.message || 'Gagal menghapus Pemasok'
        throw error
      } finally {
        this.loading = false
      }
    }
  },
  getters: {}
})
