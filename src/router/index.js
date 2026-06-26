import { createRouter, createWebHistory } from 'vue-router'

import AppLayout from '@/layout/AppLayout.vue'
import { useAuthStore } from '../stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: AppLayout,
      children: [
        {
          path: '',
          component: () => import('../views/HomeView.vue')
        },
        {
          path: '/satuan',
          component: () => import('../views/pages/master/Satuan.vue')
        },
        {
          path: '/model',
          component: () => import('../views/pages/master/Model.vue')
        },
        {
          path: '/production',
          component: () => import('../views/pages/master/Production.vue')
        },
        {
          path: '/productionbarang',
          component: () => import('../views/pages/master/ProductionBarang.vue')
        },
        {
          path: '/employee',
          component: () => import('../views/pages/master/Employee.vue')
        },
        {
          path: '/jenis',
          component: () => import('../views/pages/master/Jenis.vue')
        },
        {
          path: '/barang',
          component: () => import('../views/pages/master/Barang.vue')
        },
        {
          path: '/paketbarang',
          component: () => import('../views/pages/master/PaketBarang.vue')
        },
        {
          path: '/supplier',
          component: () => import('../views/pages/master/Supplier.vue')
        },
        {
            path: '/customer',
            component: () => import('../views/pages/master/Customer.vue')
        },
        {
            path: '/purchase',
            component: () => import('../views/pages/transaction/Purchase.vue')
        },
        {
            path: '/purchase-payment',
            component: () => import('../views/pages/transaction/PurchasePayment.vue')
        },
        {
            path: '/sales',
            component: () => import('../views/pages/transaction/Sales.vue')
        },
        {
            path: '/sales-payment',
            component: () => import('../views/pages/transaction/SalesPayment.vue')
        },
        {
            path: '/finance',
            component: () => import('../views/pages/transaction/Finance.vue')
        },
        {
            path: '/inventory',
            component: () => import('../views/pages/transaction/Inventory.vue')
        },
        {
            path: '/slipgaji',
            component: () => import('../views/pages/transaction/SlipGaji.vue')
        },
        {
            path: '/produksi',
            component: () => import('../views/pages/transaction/Produksi.vue')
        },
        {
            path: '/bukuhutang',
            component: () => import('../views/pages/report/BukuHutang.vue')
        },
        {
            path: '/bukupiutang',
            component: () => import('../views/pages/report/BukuPiutang.vue')
        },
        {
            path: '/salesreport',
            component: () => import('../views/pages/report/SalesReport.vue')
        },
        {
            path: '/purchasereport',
            component: () => import('../views/pages/report/PurchaseReport.vue')
        },
        {
            path: '/profitloss',
            component: () => import('../views/pages/report/ProfitLoss.vue')
        },
        {
          path: '/auth/logout'
        },
        {
            path: '/penggajian',
            component: () => import('../views/pages/transaction/Penggajian.vue')
        }
      ],
      meta: { requiresAuth: true }
    },
    {
      path: '/auth/login',
      name: 'Login',
      component: () => import('../views/pages/auth/Login.vue')
    }
  ]
})

router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()
  const requiresAuth = to.meta.requiresAuth
  //const userIsAuthenticated = authStore.isAuthenticated

  if (requiresAuth && !authStore.token) {
    next('/auth/login')
  } else if ((to.name === 'Login' || to.name === 'Register') && authStore.token) {
    next('/')
  } else {
    next()
  }

})

export default router
