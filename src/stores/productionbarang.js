// src/stores/auth.js
import { defineStore } from 'pinia'
import axios from '../axios'

export const useProductionBarangStore = defineStore('ProductionBarang', {
  state: () => ({
    ProductionBarangs: [],
    ProductionBarangAll: [],
    error: null,
  }),
  actions: {
    async doCreateProductionBarang(payload) {
      try {
        const response = await axios.post('/production-barang', payload)
        //this.ProductionBarangs.push(response.data.data)
        return response
      } catch (error) {
        console.error('Error creating production barang:', error.response?.data || error.message)
        if (error.response && error.response.status === 422) {
            console.error(error.response.data.message);
                    this.error = error.response?.data?.message 
        }
        throw new Error(error.response?.data?.message || 'Failed to create productionbarang')
      }
    },
    async doPregenProductionBarang(payload) {
      try {
        const response = await axios.post('/production-barang/regenerate', payload)
        return response
      } catch (error) {
        console.error('Error regenerating production barang:', error.response?.data || error.message)
        if (error.response && error.response.status === 422) {
            console.error(error.response.data.message);
                    this.error = error.response?.data?.message 
        }
        throw new Error(error.response?.data?.message || 'Failed to regenerate productionbarang')
      }
    },
    async fetchProductionBarang() {
      try {
        const response = await axios.get('/production-barang')
        this.ProductionBarangs = response.data.data
      } catch (error) {
        throw new Error('Fetch Data Failed')
      }
    },
    async fetchProductionBarangAll(payload) {
      try {
        const response = await axios.get('/production-barang/productionservice', {
          params: {
            productionservice: payload
          }
        })
        this.ProductionBarangAll = response.data.data
      } catch (error) {
        throw new Error('Fetch Data Failed')
      }
    },
    async doUpdateProductionBarang(payload) {
      try {
        await axios.put(`/production-barang/${payload.id}`, payload)

        const index = this.ProductionBarangs.findIndex((s) => s.id === payload.id)
        if (index !== -1) {
          this.ProductionBarangs[index] = { ...this.ProductionBarangs[index], ...payload }
        }

      } catch (error) {
        throw new Error('Update Data Failed')
      }
    },
    async doDeleteProductionBarang(payload) {
      try {    
        await axios.delete('/production-barang/bycondition', {
          data: {
            production_id: payload.production_id,
            model_id: payload.model_id,
            productionservice: payload.productionservice,
          },
        });
        
//        await axios.delete(`/production-barang/bycondition`, payload)

        const index = this.ProductionBarangs.findIndex((s) => s.id === payload.id)
        if (index !== -1) {
          this.ProductionBarangs.splice(index, 1)
        }
      } catch (error) {
        throw new Error('Delete Data Failed')
      }
    }
  },
  getters: {
    getByModelId: (state) => (model_id) => {
        const seen = new Set()
        return state.ProductionBarangAll
            .filter(item => {
            return item.model_id === model_id &&
                !seen.has(item.production_id) &&
                seen.add(item.production_id)
            })
            .sort((a, b) => {
            const aVal = a.sort_number ?? 0
            const bVal = b.sort_number ?? 0
            return aVal - bVal
            })
    }
  }
})
