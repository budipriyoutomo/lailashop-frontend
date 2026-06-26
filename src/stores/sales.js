// src/stores/auth.js
import { defineStore } from 'pinia'
import axios from '../axios'

export const useSalesStore = defineStore('Sales', {
  state: () => ({
    Receivable:[],
    SalesReports:[],
    Saless: [],
    SalesPayments: [],
    loading: false,
    error: null,
    success: false,
    salesNo: null,
    pdfURL:null,
    showPDF:false
  }),
  actions: {
    async doCreateSales(payload) {
      this.loading = true
      this.error = null
      this.success = false

      try {
        const res = await axios.post('/sales', payload)
        this.success = true
        await this.doPrintSales(res.data.data.id)
        return res.data
      } catch (err) {
        this.error = err.response?.data?.message || 'Gagal menyimpan pembelian'
        throw err
      } finally {
        this.loading = false
      }
    },
    async doPrintSales(id){
        try {
            const response = await axios.get(`/sales/${id}/print`,{
                responseType: 'blob',
            });
            const blob = new Blob([response.data], { type: 'application/pdf' });
            const url = window.URL.createObjectURL(blob);
            window.open(url,'_blank')
            return response
        } catch (error) {
            this.error = error.response?.data?.message
        }
    },
    async fetchSales() {
      try {
        const response = await axios.get('/sales')
        this.Saless = response.data.data
      } catch (error) {
        throw new Error('Fetch Data Failed')
      }
    },
    async fetchSalesbyPayment(customerId) {
      try {

        const response = await axios.get(`sales/customer-credit/${customerId}`)
        this.SalesPayments = response.data.creditSales
      } catch (error) {
        throw new Error('Fetch Data Failed')
      }
    },
    async doUpdateSales(payload) {
      try {
        await axios.put(`/sales/${payload.id}`, payload)

        const index = this.Saless.findIndex((s) => s.id === payload.id)
        if (index !== -1) {
          this.Saless[index] = { ...this.Saless[index], ...payload }
        }

      } catch (error) {
        throw new Error('Update Data Failed')
      }
    },
    async doDeleteSales(payload) {
      try {
        await axios.delete(`/sales/${payload}`)

        const index = this.Saless.findIndex((s) => s.id === payload.id)
        if (index !== -1) {
          this.Saless.splice(index, 1)
        }
      } catch (error) {
        throw new Error('Delete Data Failed')
      }
    },
    async doGetSalesNo() {
      try {
        const response = await axios.get(`/sales/generate-nosales`)
        const salesNo = response.data.nosales
        this.salesNo = salesNo ;
        return salesNo
      } catch (error) {
        throw new Error('Fetch Data Failed')
      }
    },
    async fetchSalesReport(payload) {
      try {
        const response = await axios.get('/sales/report', {params: payload})
        this.SalesReports = response.data.data
        return response.data
      } catch (error) {
        throw new Error('Fetch Data Failed')
      }
    },
    async printSalesReport(payload) {
         try {
            const response = await axios.post(`/sales/printreport`, payload, {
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
    async fetchPiutangSummaryByDateRange(payload) {
        try {
            const response = await axios.post('/sales/piutangbook', payload)
            this.Receivable = response.data.detail
            return response.data
        } catch (error) {
            throw new Error("Fetch Data Failed");
        }
    },
    async printpiutangReport(payload){
        try {
            const response = await axios.post(`/sales/printpiutangreport`, payload, {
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
    getSalesSummaryThisMonth: (state) => {
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();

    const filtered = state.Saless.filter(sale => {
        const saleDate = new Date(sale.tanggal);
        return (
            saleDate.getMonth() === currentMonth &&
            saleDate.getFullYear() === currentYear
        );
    });

    const totalAmount = filtered.reduce((sum, sale) => sum + (sale.total || 0), 0);
    const totalSubtotal = filtered.reduce((sum, sale) => sum + (sale.subtotal || 0), 0);
    const totalQty = filtered.reduce((sum, sale) => {
        return sum + sale.details.reduce((dSum, item) => dSum + (item.qty || 0), 0);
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
