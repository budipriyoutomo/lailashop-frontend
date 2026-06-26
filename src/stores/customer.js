// src/stores/auth.js
import { defineStore } from 'pinia'
import axios from '../axios'

export const useCustomerStore = defineStore('Customer', {
  state: () => ({
    Customers: [],
    error: null,
    success: false,
    loading: false,
  }),
  actions: {
    async doCreateCustomer(payload) {
      this.loading = true
      this.error = null
      this.success = false
      try {
        const response = await axios.post('/customers', payload)
        this.success = true
        this.Customers.push(response.data.data)
        return response
      } catch (err) {
        this.error = err.response?.data?.message || 'Gagal menyimpan Pemasok'
        throw err
      }finally {
        this.loading = false
      }
    },
    async fetchCustomer() {
      try {
        const response = await axios.get('/customers')
        this.Customers = response.data.data
      } catch (error) {
        throw new Error('Fetch Data Failed')
      }
    },
    async doUpdateCustomer(payload) {
      try {
        await axios.put(`/customers/${payload.id}`, payload)

        const index = this.Customers.findIndex((s) => s.id === payload.id)
        if (index !== -1) {
          this.Customers[index] = { ...this.Customers[index], ...payload }
        }

      } catch (error) {
        throw new Error('Update Data Failed')
      }
    },
    async doDeleteCustomer(payload) {
      try {
        await axios.delete(`/customers/${payload}`)

        const index = this.Customers.findIndex((s) => s.id === payload.id)
        if (index !== -1) {
          this.Customers.splice(index, 1)
        }
      } catch (error) {
        throw new Error('Delete Data Failed')
      }
    }
  },
  getters: {}
})
