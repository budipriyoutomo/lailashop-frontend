// src/stores/auth.js
import { defineStore } from 'pinia'
import axios from '../axios'

export const usePurchaseStore = defineStore('Purchase', {
  state: () => ({
    Payable:[],
    PurchaseReports:[],
    Purchases: [],
    PurchasePayments: [],
    loading: false,
    error: null,
    success: false,
    purchaseNo: null,
  }),
  actions: {
    async doCreatePurchase(payload) {
      this.loading = true
      this.error = null
      this.success = false
      try {

        const res = await axios.post('/purchases', payload)
        this.success = true
        return res.data

      } catch (err) {
        this.error = err.response?.data?.message || 'Gagal menyimpan pembelian'
        throw err
      } finally {
        this.loading = false
      }

    },
    async fetchPurchase() {
      try {
        const response = await axios.get('/purchases')
        this.Purchases = response.data.data
      } catch (error) {
        throw new Error('Fetch Data Failed')
      }
    },
    async fetchPurchaseReport(payload){
      try {
        const response = await axios.get('/purchases/report', {params: payload})
        this.PurchaseReports = response.data.data
        return response.data
      } catch (error) {
        throw new Error('Fetch Data Failed')
      }
    },
    async printPurchaseReport(payload) {
        try {
            const response = await axios.post(`/purchases/printreport`, payload, {
                responseType:'blob'
            })

            const blob = new Blob([response.data], { type: 'application/pdf' });
            const url = window.URL.createObjectURL(blob);
            window.open(url,'_blank')
            return response

        } catch (error) {
            throw new Error('Fetch Data Failed')
        }
    },
    async fetchPurchasebyPayment(supplierId) {
      try {
        const response = await axios.get(`purchases/supplier-credit/${supplierId}`)
        this.PurchasePayments = response.data.creditPurchases
      } catch (error) {
        throw new Error('Fetch Data Failed')
      }
    },
    async doUpdatePurchase(payload) {
      try {
        const res = await axios.put(`/purchases/${payload.id}`, payload)
        return res.data
      } catch (error) {
        throw new Error('Update Data Failed')
      }
    },
    async doDeletePurchase(payload) {
      try {
        await axios.delete(`/purchases/${payload}`)

            const index = this.Purchases.findIndex((s) => s.id === payload.id)
            if (index !== -1) {
            this.Purchases.splice(index, 1)
            }
      } catch (error) {
        throw new Error('Delete Data Failed')
      }
    },
    async doGetPurchaseNo() {
      try {
        const response = await axios.get(`/purchases/generate-nopurchase`)
        const purchaseNo = response.data.nopurchase
        this.purchaseNo = purchaseNo;
        return purchaseNo
      } catch (error) {
        throw new Error('Fetch Data Failed')
      }
    },
    async fetchHutangSummaryByDateRange(payload) {
        try {
            const response = await axios.post('/purchases/hutangbook', payload)
            this.Payable = response.data.detail
            return response.data
        } catch (error) {
            throw new Error("Fetch Data Failed");
        }
    },
    async printhutangReport(payload){
        try {
            const response = await axios.post(`/purchases/printhutangreport`, payload, {
                responseType:'blob'
            })

            const blob = new Blob([response.data], { type: 'application/pdf' });
            const url = window.URL.createObjectURL(blob);
            window.open(url,'_blank')
            return response

        } catch (error) {
            throw new Error('Fetch Data Failed')
        }
    }

  },
  getters: {
    getPurchaseSummaryThisMonth: (state) => {
        const currentDate = new Date();
        const currentMonth = currentDate.getMonth();
        const currentYear = currentDate.getFullYear();

        const filtered = state.Purchases.filter(purchase => {
            const date = new Date(purchase.tanggal);
            return (
                date.getMonth() === currentMonth &&
                date.getFullYear() === currentYear
            );
        });

        const totalAmount = filtered.reduce((sum, purchase) => sum + (purchase.total || 0), 0);
        const totalSubtotal = filtered.reduce((sum, purchase) => sum + (purchase.subtotal || 0), 0);
        const totalQty = filtered.reduce((sum, purchase) => {
            return sum + purchase.details.reduce((dSum, item) => dSum + (item.qty || 0), 0);
        }, 0);

        return {
            jumlahTransaksi: filtered.length,
            totalAmount,
            totalSubtotal,
            totalQty
        };
    }


  }
})
