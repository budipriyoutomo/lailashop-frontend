// src/stores/auth.js
import { defineStore } from 'pinia'
import axios from '../axios'

export const useSalesPaymentStore = defineStore('SalesPayment', {
  state: () => ({
    SalesPayments: [],
    loading: false,
    error: null,
    success: false
  }),
  actions: {
    async doCreateSalesPayment(payload) {
      this.loading = true
      this.error = null
      this.success = false

      try {
        const res = await axios.post('/salespayments', payload)
        this.success = true
        return res.data
      } catch (err) {
        this.error = err.response?.data?.message || 'Gagal menyimpan Penjualan'
        throw err
      } finally {
        this.loading = false
      }
    },

    /*
    async doCreateSalesPayment(payload) {
      try {
        const response = await axios.post('/salespayments', payload)
        this.SalesPayments.push(response.data.data)
        return response
      } catch (error) {
        console.error('Error creating salespayment:', error.response?.data || error.message)
        throw new Error(error.response?.data?.message || 'Failed to create salespayment')
      }
    },
    */
    async fetchSalesPayment() {
      try {
        const response = await axios.get('/salespayments')
        this.SalesPayments = response.data.data
      } catch (error) {
        throw new Error('Fetch Data Failed')
      }
    },
    async doUpdateSalesPayment(payload) {
      try {
        await axios.put(`/salespayments/${payload.id}`, payload)

        const index = this.SalesPayments.findIndex((s) => s.id === payload.id)
        if (index !== -1) {
          this.SalesPayments[index] = { ...this.SalesPayments[index], ...payload }
        }

      } catch (error) {
        throw new Error('Update Data Failed')
      }
    },
    async doDeleteSalesPayment(payload) {
      try {
        await axios.delete(`/salespayments/${payload}`)

        const index = this.SalesPayments.findIndex((s) => s.id === payload.id)
        if (index !== -1) {
          this.SalesPayments.splice(index, 1)
        }
      } catch (error) {
        throw new Error('Delete Data Failed')
      }
    }

  },
  getters: {}
})
