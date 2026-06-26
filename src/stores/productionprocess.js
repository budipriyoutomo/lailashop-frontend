// src/stores/auth.js
import { defineStore } from 'pinia'
import axios from '../axios'

export const useProductionProcessStore = defineStore('ProductionProcess', {
  state: () => ({
    ProductionProcesss: [],
    ProductionProcesssDetails: [],
    productionNo: null,
  }),
  actions: {
    async doCreateProductionProcess(payload) {
      try {
        const response = await axios.post('/production-process', payload)
        this.ProductionProcesss.push(response.data.data)
        return response.data.data
      } catch (error) {
        console.error('Error creating production barang:', error.response?.data || error.message)
        throw new Error(error.response?.data?.message || 'Failed to create productionbarang')
      }
    },
    async fetchProductionProcess() {
      try {
        const response = await axios.get('/production-process')
        this.ProductionProcesss = response.data.data
      } catch (error) {
        throw new Error('Fetch Data Failed')
      }
    },
    async doUpdateProductionProcess(payload) {
      try {
        console.log(payload);
        console.log(payload.production_no);
        await axios.put(`/production-process/${payload.production_no}`, payload)

        const index = this.ProductionProcesss.findIndex((s) => s.id === payload.id)
        if (index !== -1) {
          this.ProductionProcesss[index] = { ...this.ProductionProcesss[index], ...payload }
        }

      } catch (error) {
        throw new Error('Update Data Failed')
      }
    },
    async doDeleteProductionProcess(payload) {
      try {
        await axios.delete(`/production-process/${payload}`)

        const index = this.ProductionProcesss.findIndex((s) => s.id === payload.id)
        if (index !== -1) {
          this.ProductionProcesss.splice(index, 1)
        }
      } catch (error) {
        throw new Error('Delete Data Failed')
      }
    },
    async doGetProductionNo() {
      try {
        const response = await axios.get(`/production-process/generate-noproduction`)
        this.productionNo = response.data.noproduction
      } catch (error) {
        throw new Error('Fetch Data Failed')
      }
    },
    
    async doGetProductionProcessDetails(id,payload) {
      try { 
        const response = await axios.post(`/production-process/${id}/details`,payload)
        this.ProductionProcesssDetails = response.data.data
      } catch (error) {
        throw new Error('Fetch Data Failed')
      }
    },

    async doUpdateProductionProcessDetails(item) {
      try { 
        const response = await axios.put(`/production-process/${item.productionprocess_id}/details`, item)
/*        const index = this.ProductionProcesssDetails.findIndex((s) => s.id === item.id)
        if (index !== -1) {
          this.ProductionProcesssDetails[index] = { ...this.ProductionProcesssDetails[index], ...response.data.data }
        } */
      } catch (error) {
        throw new Error('Update Data Failed')
      }
    } 
  },
  getters: {
    isItemLocked: () => (item) => {
    const total = Number(item.qty_done || 0) + Number(item.qty_failed || 0);
    return total === Number(item.qty);
  },
  currentActiveId(state) {   

    const current = state.ProductionProcesssDetails.find(item => {
      const qty = Number(item.qty)
      const qtysisa = Number(item.qtysisa);
      return qtysisa === qty && item.keterangan !== '';
    });

    return current?.idprod;
  }

  }
})
