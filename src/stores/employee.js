// src/stores/auth.js
import { defineStore } from 'pinia'
import axios from '../axios'

export const useEmployeeStore = defineStore('Employee', {
  state: () => ({
    Employees: []
  }),
  actions: {
    async doCreateEmployee(payload) {
      try {
        const response = await axios.post('/employee', payload)
        this.Employees.push(response.data.data)
        return response
      } catch (error) {
        console.error('Error creating employee:', error.response?.data || error.message)
        throw new Error(error.response?.data?.message || 'Failed to create employee')
      }
    },
    async fetchEmployee() {
      try {
        const response = await axios.get('/employee')
        this.Employees = response.data.data
      } catch (error) {
        throw new Error('Fetch Data Failed')
      }
    },
    async doUpdateEmployee(payload) {
      try {
        await axios.put(`/employee/${payload.id}`, payload)

        const index = this.Employees.findIndex((s) => s.id === payload.id)
        if (index !== -1) {
          this.Employees[index] = { ...this.Employees[index], ...payload }
        }

      } catch (error) {
        throw new Error('Update Data Failed')
      }
    },
    async doDeleteEmployee(payload) {
      try {
        await axios.delete(`/employee/${payload}`)

        const index = this.Employees.findIndex((s) => s.id === payload.id)
        if (index !== -1) {
          this.Employees.splice(index, 1)
        }
      } catch (error) {
        throw new Error('Delete Data Failed')
      }
    }
  },
  getters: {}
})
