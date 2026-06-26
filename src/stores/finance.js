// src/stores/auth.js
import { defineStore } from 'pinia'
import axios from '../axios'

export const useFinanceStore = defineStore('Finance', {
  state: () => ({
    FinanceData:[],
    Finances: [],
    loading: false,
    error: null,
    success: false,
    financeNo: null,
    EmployeeSalaries: [],
  }),
  actions: {
    async doCreateFinance(payload) {
      this.loading = true
      this.error = null
      this.success = false

      try {
        const res = await axios.post('/finances', payload)
        this.success = true
        return res.data
      } catch (err) {
        this.error = err.response?.data?.message || 'Gagal menyimpan Transaksi Keuangan'
        throw err
      } finally {
        this.loading = false
      }
    },

    async fetchFinance() {
      try {
        const response = await axios.get('/finances')
        this.Finances = response.data.data
      } catch (error) {
        throw new Error('Fetch Data Failed')
      }
    },
    async fetchEmployeeSalaries(payload) {  
      try {  
        const response = await axios.post('/finances/gaji', payload, { timeout: 10000 })
        this.EmployeeSalaries = response.data.data 
      } catch (error) {
        throw new Error('Fetch Data Failed')
      }
    },
    async doUpdateFinance(payload) {
      try {
        await axios.put(`/finances/${payload.id}`, payload)

        const index = this.Finances.findIndex((s) => s.id === payload.id)
        if (index !== -1) {
          this.Finances[index] = { ...this.Finances[index], ...payload }
        }

      } catch (error) {
        throw new Error('Update Data Failed')
      }
    },
    async doDeleteFinance(payload) {
      try {
        await axios.delete(`/finances/${payload}`)

        const index = this.Finances.findIndex((s) => s.id === payload.id)
        if (index !== -1) {
          this.Finances.splice(index, 1)
        }
      } catch (error) {
        throw new Error('Delete Data Failed')
      }
    },
    async doGetFinanceNo() {
      try {
        const response = await axios.get(`/finances/generate-nofinance`)
        this.financeNo = response.data.nofinance
      } catch (error) {
        throw new Error('Fetch Data Failed')
      }
    },
    async  printGajiPdf(payload) {
        try {
            const response = await axios.post(`/finances/slipgaji`, payload, {
                responseType: 'blob'
            });

            const blob = new Blob([response.data], { type: 'application/pdf' });

            // cek platform
            const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
            const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);

            if (isIOS || isSafari) {
                // iOS/Safari: buka PDF di tab baru menggunakan base64
                const reader = new FileReader();
                reader.onloadend = function () {
                    const base64data = reader.result;
                    const newWindow = window.open(base64data, '_blank');
                    if (!newWindow) {
                        // fallback jika pop-up diblok
                        alert("Pop-up diblok, silakan izinkan pop-up untuk melihat PDF.");
                    }
                };
                reader.readAsDataURL(blob);
            } else {
                // Browser modern: buat object URL dan buka di tab baru
                const url = window.URL.createObjectURL(blob);
                const newWindow = window.open(url, '_blank');
                if (!newWindow) {
                    // fallback download jika pop-up diblok
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = 'slipgaji.pdf';
                    link.click();
                    window.URL.revokeObjectURL(url);
                }
            }

            return response;
        } catch (error) {
            throw new Error('Fetch Data Failed');
        }
    },
    async printListGaji(payload){
        try {
            const response = await axios.post(`/finances/listgaji`, payload, {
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
    async fetchFinanceData(payload){
        try {
            const response = await axios.post('finances/profitloss', payload)
            this.FinanceData = response.data
        } catch (error) {
            throw new Error('Fetch Data Failed')
        }
    },
    async printFinanceData(payload){
        try {
            const response = await axios.post('finances/printpnl', payload, {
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

  }
})
