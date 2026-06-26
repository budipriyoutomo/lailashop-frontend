// src/stores/auth.js
import { defineStore } from 'pinia'
import axios from '../axios'

export const usePurchasePaymentStore = defineStore('PurchasePayment', {
  state: () => ({
    PurchasePayments: [],
    loading: false,
    error: null,
    success: false
  }),
  actions: {
    async doCreatePurchasePayment(payload) {
      this.loading = true
      this.error = null
      this.success = false

      try {
        const res = await axios.post('/purchasespayments', payload)
        this.success = true
        return res.data
      } catch (err) {
        this.error = err.response?.data?.message || 'Gagal menyimpan pembelian'
        throw err
      } finally {
        this.loading = false
      }
    },

    /*
    async doCreatePurchasePayment(payload) {
      try {
        const response = await axios.post('/purchasepayments', payload)
        this.PurchasePayments.push(response.data.data)
        return response
      } catch (error) {
        console.error('Error creating purchasepayment:', error.response?.data || error.message)
        throw new Error(error.response?.data?.message || 'Failed to create purchasepayment')
      }
    },
    */
    async fetchPurchasePayment() {
      try {
        const response = await axios.get('/purchasespayments')
        this.PurchasePayments = response.data.data
      } catch (error) {
        throw new Error('Fetch Data Failed')
      }
    },
    async doUpdatePurchasePayment(payload) {
      try {
        await axios.put(`/purchasespayments/${payload.id}`, payload)

        const index = this.PurchasePayments.findIndex((s) => s.id === payload.id)
        if (index !== -1) {
          this.PurchasePayments[index] = { ...this.PurchasePayments[index], ...payload }
        }

      } catch (error) {
        throw new Error('Update Data Failed')
      }
    },
    async doDeletePurchasePayment(payload) {
      try {
        await axios.delete(`/purchasespayments/${payload}`)

        const index = this.PurchasePayments.findIndex((s) => s.id === payload.id)
        if (index !== -1) {
          this.PurchasePayments.splice(index, 1)
        }
      } catch (error) {
        throw new Error('Delete Data Failed')
      }
    }

  },
  getters: {}
})
