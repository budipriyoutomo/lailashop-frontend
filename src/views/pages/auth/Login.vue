<template>
  <div
    class="surface-ground flex align-items-center justify-content-center min-h-screen min-w-screen overflow-hidden"
  >
    <div class="flex flex-column align-items-center justify-content-center"> 
      <div
        style="
          border-radius: 56px;
          padding: 0.3rem;
          background: linear-gradient(180deg, var(--primary-color) 10%, rgba(33, 150, 243, 0) 30%);
        "
      >
        <div class="w-full surface-card py-8 px-5 sm:px-8" style="border-radius: 53px">
          <div class="text-center mb-5">
            <div class="text-900 text-3xl font-medium mb-3">Welcome</div>
            <span class="text-600 font-medium">Sign in to continue</span>
          </div>
          <div class="text-center mb-5">
            <ProgressSpinner
              v-if="loading"
              style="width: 50px; height: 50px"
              strokeWidth="6"
              fill="var(--surface-ground)"
            />
          </div>
          <div class="flex flex-column gap-5">
            <FloatLabel>
              <label for="email">Email Address</label>
              <InputText
                id="email"
                type="text"
                class="w-full"
                style="padding: 1rem"
                v-model="payload.email"
              />
            </FloatLabel>
            <FloatLabel>
              <label for="password">Password</label>
              <Password
                id="password"
                v-model="payload.password"
                :toggleMask="true"
                class="w-full"
                inputClass="w-full"
                :inputStyle="{ padding: '1rem' }"
                inputId="password"
              ></Password
            ></FloatLabel>
             
            <div class="flex align-items-center justify-content-between mb-5 gap-5">
              <div class="flex align-items-center">
                <Checkbox v-model="checked" id="rememberme1" binary class="mr-2"></Checkbox>
                <label for="rememberme1">Remember me</label>
              </div>
              <a
                class="font-medium no-underline ml-2 text-right cursor-pointer"
                style="color: var(--primary-color)"
                >Forgot password?</a
              >
            </div>
            <Button
              label="Sign In"
              class="w-full p-3 text-xl"
              @click="login"
              id="submit"
              :disabled="loading"
            ></Button>
          </div>
        </div>
      </div>
    </div>
  </div>
  <AppConfig simple />
</template>

<style scoped>
.pi-eye {
  transform: scale(1.6);
  margin-right: 1rem;
}

.pi-eye-slash {
  transform: scale(1.6);
  margin-right: 1rem;
}
</style>

<script setup>
import { useLayout } from '@/layout/composables/layout'
import { reactive, ref, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import AppConfig from '@/layout/AppConfig.vue'
import router from '@/router'

import ProgressSpinner from 'primevue/progressspinner'

const checked = ref(false)
const authStore = useAuthStore()
const { layoutConfig } = useLayout()
const payload = reactive({
  email: '',
  password: ''
})
const loading = ref(false)

async function login() {
  loading.value = true
  try {
    await authStore.login(payload)
    router.push('/')
  } catch (error) {
    console.log(error)
  } finally {
    loading.value = false
  }
}

const logoUrl = computed(() => {
  return `/layout/images/${layoutConfig.darkTheme.value ? 'logo-white' : 'logo-dark'}.svg`
})
</script>
