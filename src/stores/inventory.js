// src/stores/auth.js
import { defineStore } from 'pinia'
import axios from '../axios'

export const useInventoryStore = defineStore('Inventory', {
  state: () => ({
    Inventorys: [],
    loading: false,
    error: null,
    success: false,
    inventoryNo: null,
  }),
  actions: {
    async doCreateInventory(payload) {
      this.loading = true
      this.error = null
      this.success = false

      try {
        const res = await axios.post('/inventories', payload)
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
    async doCreateInventory(payload) {
      try {
        const response = await axios.post('/inventorys', payload)
        this.Inventorys.push(response.data.data)
        return response
      } catch (error) {
        console.error('Error creating inventory:', error.response?.data || error.message)
        throw new Error(error.response?.data?.message || 'Failed to create inventory')
      }
    },
    */
    async fetchInventory() {
      try {
        const response = await axios.get('/inventories')
        this.Inventorys = response.data.data
      } catch (error) {
        throw new Error('Fetch Data Failed')
      }
    },
    async doUpdateInventory(payload) {
      try {
        await axios.put(`/inventories/${payload.id}`, payload)

        const index = this.Inventorys.findIndex((s) => s.id === payload.id)
        if (index !== -1) {
          this.Inventorys[index] = { ...this.Inventorys[index], ...payload }
        }

      } catch (error) {
        throw new Error('Update Data Failed')
      }
    },
    async doDeleteInventory(payload) {
      try {
        await axios.delete(`/inventories/${payload}`)

        const index = this.Inventorys.findIndex((s) => s.id === payload.id)
        if (index !== -1) {
          this.Inventorys.splice(index, 1)
        }
      } catch (error) {
        throw new Error('Delete Data Failed')
      }
    },
    async doGetInventoryNo() {
      try {
        const response = await axios.get(`/inventories/generate-noinventory`)
        this.inventoryNo = response.data.data
        return response.data.data
      } catch (error) {
        throw new Error('Fetch Data Failed')
      }
    }

  },
  getters: {

  }
})
