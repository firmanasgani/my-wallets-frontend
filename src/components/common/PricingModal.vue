<template>
  <Transition
    enter-active-class="transition ease-out duration-300"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
    leave-active-class="transition ease-in duration-200"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <div
      v-if="isOpen"
      class="fixed inset-0 z-50 overflow-y-auto bg-slate-900 bg-opacity-60 backdrop-blur-sm flex items-center justify-center p-4 min-h-screen"
      @click.self="closeModal"
    >
      <Transition
        enter-active-class="transition ease-out duration-300"
        enter-from-class="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
        enter-to-class="opacity-100 translate-y-0 sm:scale-100"
        leave-active-class="transition ease-in duration-200"
        leave-from-class="opacity-100 translate-y-0 sm:scale-100"
        leave-to-class="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
      >
        <div
          v-if="isOpen"
          class="relative transform rounded-2xl bg-white dark:bg-slate-800 text-left shadow-2xl transition-all w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col"
        >
          <!-- Header -->
          <div
            class="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/50"
          >
            <h3 class="text-xl font-bold text-slate-800 dark:text-white">
              {{ modalHeaderTitle }}
            </h3>
            <button
              @click="closeModal"
              class="text-slate-400 hover:text-slate-600 transition-colors"
            >
              <i class="fa-solid fa-xmark text-xl"></i>
            </button>
          </div>

          <div class="flex-1 overflow-y-auto p-6">
            <!-- Loading State -->
            <div
              v-if="subscriptionStore.isLoading"
              class="flex flex-col items-center justify-center py-20"
            >
              <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2E8B57]"></div>
              <p class="mt-4 text-slate-500 font-medium">Memuat paket langganan...</p>
            </div>

            <!-- Error State -->
            <div
              v-else-if="subscriptionStore.error"
              class="bg-red-50 p-4 rounded-xl border border-red-100 flex items-center gap-3 text-red-700"
            >
              <i class="fa-solid fa-circle-exclamation text-xl"></i>
              <p>{{ subscriptionStore.error }}</p>
              <button
                @click="subscriptionStore.fetchPlans"
                class="ml-auto text-sm font-bold underline hover:no-underline"
              >
                Coba Lagi
              </button>
            </div>

            <!-- STEP 1: PLAN SELECTION -->
            <div v-else-if="currentStep === 'PLAN_SELECTION'" class="space-y-8">
              <div class="text-center max-w-lg mx-auto">
                <h4 class="text-2xl font-extrabold text-slate-900 dark:text-white mb-2">
                  {{ businessOnly ? 'Kelola Bisnis Lebih Profesional' : 'Buka Potensi Penuh Keuanganmu' }}
                </h4>
                <p class="text-slate-500 dark:text-slate-400">
                  Pilih durasi yang paling cocok dan nikmati semua fitur tanpa batas.
                </p>
              </div>

              <!-- Durations Table/Grid -->
              <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div
                  v-for="plan in premiumPlans"
                  :key="plan.id"
                  class="group relative flex flex-col p-6 rounded-2xl border-2 transition-all duration-300 cursor-pointer"
                  :class="[
                    selectedPlanId === plan.id
                      ? 'border-[#2E8B57] bg-indigo-50/30'
                      : 'border-slate-100 hover:border-emerald-200 hover:bg-slate-50',
                  ]"
                  @click="selectedPlanId = plan.id"
                >
                  <!-- Badge for Best Value -->
                  <div
                    v-if="plan.durationMonths === 12"
                    class="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-orange-500 to-amber-500 text-white text-[10px] font-black px-3 py-1 rounded-full shadow-sm tracking-wider uppercase"
                  >
                    Nilai Terbaik
                  </div>

                  <div class="mb-4">
                    <span
                      class="text-sm font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest"
                      >{{ plan.durationMonths }} Bulan</span
                    >
                    <h5 class="text-xl font-bold text-slate-800 dark:text-white mt-1">
                      {{ plan.name }}
                    </h5>
                  </div>

                  <div class="flex items-baseline gap-1 mb-4">
                    <span class="text-3xl font-black text-slate-900 dark:text-white"
                      >Rp {{ formatNumber(plan.discountPrice || plan.price) }}</span
                    >
                    <span class="text-slate-400 dark:text-slate-500 text-sm">/total</span>
                  </div>

                  <div v-if="plan.discountPrice" class="mb-6">
                    <span class="text-xs text-slate-400 line-through"
                      >Rp {{ formatNumber(plan.price) }}</span
                    >
                    <span
                      v-if="Number(plan.price) !== 0"
                      class="ml-2 text-xs font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded"
                      >Hemat {{ calculateSaving(plan) }}%</span
                    >
                  </div>

                  <div
                    class="mt-auto pt-4 flex items-center gap-2 font-bold"
                    :class="
                      selectedPlanId === plan.id
                        ? 'text-emerald-600'
                        : 'text-slate-400 group-hover:text-slate-600'
                    "
                  >
                    <i
                      class="fa-solid"
                      :class="
                        selectedPlanId === plan.id
                          ? 'fa-circle-check text-emerald-600'
                          : 'fa-circle text-slate-200'
                      "
                    ></i>
                    {{ selectedPlanId === plan.id ? 'Terpilih' : 'Pilih Paket' }}
                  </div>
                </div>
              </div>

              <!-- Features List -->
              <div class="bg-emerald-900 rounded-2xl p-8 text-white">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
                  <div
                    v-for="feature in displayedFeatures"
                    :key="feature"
                    class="flex items-start gap-3"
                  >
                    <div class="bg-[#2E8B57]/30 p-1 rounded-full">
                      <i class="fa-solid fa-check text-xs text-emerald-300"></i>
                    </div>
                    <span class="text-sm font-medium text-emerald-50">{{ feature }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- STEP 2: PAYMENT METHOD -->
            <div v-else-if="currentStep === 'PAYMENT_METHOD'" class="space-y-4 max-w-md mx-auto">
              <p class="text-sm font-semibold text-slate-700 dark:text-slate-300">Pilih metode pembayaran</p>
              <div v-if="!subscriptionStore.paymentMethodsAvailable" class="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-xl border border-amber-100 dark:border-amber-800 text-amber-700 dark:text-amber-300 text-sm">
                Pembayaran online belum tersedia saat ini. Silakan coba lagi nanti.
              </div>
              <div v-else-if="isMidtrans" class="bg-slate-50 dark:bg-slate-900/40 p-4 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-sm">
                Anda akan diarahkan ke jendela pembayaran Midtrans untuk memilih metode pembayaran.
              </div>
              <div v-else class="space-y-2">
                <label
                  v-for="m in subscriptionStore.paymentMethods"
                  :key="m.code"
                  class="flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-colors"
                  :class="
                    selectedMethodCode === m.code
                      ? 'border-[#2E8B57] bg-emerald-50/40 dark:bg-emerald-900/10'
                      : 'border-slate-200 dark:border-slate-700 hover:border-emerald-200'
                  "
                >
                  <input type="radio" :checked="selectedMethodCode === m.code" @change="selectedMethodCode = m.code" class="h-4 w-4 accent-[#2E8B57]" />
                  <span class="text-sm font-medium text-slate-800 dark:text-slate-100">{{ m.name }}</span>
                  <PaymentMethodIcon :src="m.icon_url" />
                </label>
              </div>
            </div>

            <!-- STEP: AWAITING PAYMENT -->
            <div v-else-if="currentStep === 'AWAITING_PAYMENT' && checkoutResult" class="max-w-md mx-auto space-y-4">
              <PayfestCheckoutInstructions :checkout="checkoutResult.checkout" :order-id="checkoutResult.order_id" />
              <button
                @click="checkPaymentStatus"
                :disabled="isCheckingStatus"
                class="w-full bg-[#2E8B57] text-white px-6 py-2.5 rounded-xl text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#236B43] transition-all flex items-center justify-center gap-2"
              >
                <i v-if="isCheckingStatus" class="fa-solid fa-circle-notch animate-spin"></i>
                {{ isCheckingStatus ? 'Memeriksa...' : 'Saya Sudah Membayar' }}
              </button>
            </div>

            <!-- STEP 3: SUCCESS -->
            <div
              v-else-if="currentStep === 'SUCCESS'"
              class="flex flex-col items-center justify-center py-12 text-center"
            >
              <div class="relative mb-8">
                <div
                  class="absolute inset-0 bg-green-200 rounded-full animate-ping opacity-25"
                ></div>
                <div
                  class="relative h-20 w-20 bg-green-100 rounded-full flex items-center justify-center"
                >
                  <i class="fa-solid fa-check text-3xl text-green-600"></i>
                </div>
              </div>
              <h3 class="text-3xl font-black text-slate-900 dark:text-white mb-2">
                Upgrade Berhasil!
              </h3>
              <p class="text-slate-500 dark:text-slate-400 text-lg max-w-sm mx-auto mb-10">
                Terima kasih! Akun Anda kini aktif sebagai anggota <strong>Premium</strong>. Mulai
                kelola keuanganmu lebih baik.
              </p>
              <button
                @click="finishProcess"
                class="bg-[#2E8B57] text-white px-10 py-3 rounded-xl font-bold shadow-lg shadow-emerald-200 hover:bg-[#236B43] hover:-translate-y-0.5 transition-all"
              >
                Mulai Sekarang
              </button>
            </div>
          </div>

          <!-- Sticky Footer -->
          <div
            v-if="currentStep === 'PLAN_SELECTION'"
            class="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-4"
          >
            <div v-if="selectedPlanDetails" class="flex items-center gap-3">
              <div class="bg-emerald-100 p-2 rounded-lg text-emerald-600">
                <i class="fa-solid fa-crown"></i>
              </div>
              <div>
                <p
                  class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-tighter"
                >
                  Total Bayar
                </p>
                <p class="text-lg font-black text-slate-900 dark:text-white">
                  Rp
                  {{ formatNumber(selectedPlanDetails.discountPrice || selectedPlanDetails.price) }}
                </p>
              </div>
            </div>
            <div v-else class="text-slate-400 text-sm font-medium italic">
              Silakan pilih durasi paket langganan
            </div>

            <div class="flex items-center gap-3 w-full sm:w-auto">
              <button
                type="button"
                class="flex-1 sm:flex-initial px-6 py-2.5 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-200 transition-colors"
                @click="closeModal"
              >
                Batal
              </button>
              <button
                @click="goToPaymentMethod"
                :disabled="!selectedPlanId"
                class="flex-1 sm:flex-initial bg-[#2E8B57] text-white px-10 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-emerald-100 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#236B43] hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
              >
                Lanjutkan ke Pembayaran
              </button>
            </div>
          </div>

          <!-- Sticky Footer: PAYMENT METHOD -->
          <div
            v-if="currentStep === 'PAYMENT_METHOD'"
            class="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between gap-4"
          >
            <button
              type="button"
              class="px-6 py-2.5 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-200 transition-colors"
              @click="currentStep = 'PLAN_SELECTION'"
            >
              Kembali
            </button>
            <button
              @click="handlePayment"
              :disabled="!canPay || isProcessing"
              class="bg-[#2E8B57] text-white px-10 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-emerald-100 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#236B43] hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
            >
              <i v-if="isProcessing" class="fa-solid fa-circle-notch animate-spin"></i>
              {{ isProcessing ? 'Memproses...' : 'Bayar Sekarang' }}
            </button>
          </div>
        </div>
      </Transition>
    </div>
  </Transition>

  <AppDialog :is-open="!!errorMessage" title="Pembayaran Belum Berhasil" :eyebrow="isMidtrans ? 'MIDTRANS' : 'PAYFEST'" @close="errorMessage = null">
    <div class="pricing-error-dialog">
      <p>{{ errorMessage }}</p>
      <footer>
        <button type="button" @click="errorMessage = null">Tutup</button>
      </footer>
    </div>
  </AppDialog>
</template>

<script setup lang="ts">
import { ref, watch, computed, onMounted } from 'vue'
import { useSubscriptionStore } from '@/stores/subscriptions'
import type { PayfestCheckoutResult } from '@/stores/subscriptions'
import { useAuthStore } from '@/stores/auth'
import { payWithSnap } from '@/utils/midtransSnap'
import PayfestCheckoutInstructions from '@/components/subscriptions/PayfestCheckoutInstructions.vue'
import PaymentMethodIcon from '@/components/subscriptions/PaymentMethodIcon.vue'
import AppDialog from '@/components/common/AppDialog.vue'

const props = defineProps<{
  isOpen: boolean
  businessOnly?: boolean
}>()

const emit = defineEmits(['update:isOpen', 'success'])

const subscriptionStore = useSubscriptionStore()
const authStore = useAuthStore()

type Step = 'PLAN_SELECTION' | 'PAYMENT_METHOD' | 'AWAITING_PAYMENT' | 'SUCCESS'
const currentStep = ref<Step>('PLAN_SELECTION')
const selectedPlanId = ref<string | null>(null)
const selectedMethodCode = ref<string | null>(null)
const checkoutResult = ref<PayfestCheckoutResult | null>(null)
const isProcessing = ref(false)
const isCheckingStatus = ref(false)
const errorMessage = ref<string | null>(null)

// Payfest switched off in Settings > Integrations → old Midtrans Snap flow.
const isMidtrans = computed(() => subscriptionStore.paymentProvider === 'midtrans')
const canPay = computed(() => {
  if (subscriptionStore.isLoadingPaymentMethods || !subscriptionStore.paymentMethodsAvailable) return false
  return isMidtrans.value || !!selectedMethodCode.value
})

const modalHeaderTitle = computed(() => {
  if (currentStep.value === 'SUCCESS') return 'Pembayaran Berhasil'
  if (currentStep.value === 'PAYMENT_METHOD') return 'Pilih Metode Pembayaran'
  if (currentStep.value === 'AWAITING_PAYMENT') return 'Instruksi Pembayaran'
  return modalTitle.value
})

const premiumPlans = computed(() => {
  let plans = subscriptionStore.plans.filter((p) => p.code !== 'FREE')
  if (props.businessOnly) {
    plans = plans.filter((p) => p.code?.startsWith('BUSINESS'))
  }
  // Premium first, then Business
  return plans.sort((a, b) => {
    const aIsBusiness = a.code?.startsWith('BUSINESS') ? 1 : 0
    const bIsBusiness = b.code?.startsWith('BUSINESS') ? 1 : 0
    return aIsBusiness - bIsBusiness
  })
})

const selectedPlanDetails = computed(() => {
  return subscriptionStore.plans.find((p) => p.id === selectedPlanId.value)
})

const premiumFeatures = [
  'Akun Keuangan Tanpa Batas',
  'Kategori Kustom Tanpa Batas',
  'Laporan & Analisis Lanjutan',
  'Transaksi Berulang Otomatis',
  'Fitur Budgeting Lengkap',
  'Lampiran Struk Transaksi',
  'Export Data (CSV/Excel)',
  'Dukungan Prioritas 24/7',
]

const businessFeatures = [
  'Invoice & Manajemen Klien',
  'Chart of Accounts Lengkap',
  'Jurnal Akuntansi Double-Entry',
  'Laporan Keuangan Bisnis',
  'Buku Besar per Akun',
  'Manajemen Tim dengan Role RBAC',
  'Pembayaran via Midtrans',
  'Pajak PPN Otomatis',
]

const displayedFeatures = computed(() => {
  if (selectedPlanId.value) {
    return selectedPlanDetails.value?.code?.startsWith('BUSINESS') ? businessFeatures : premiumFeatures
  }
  return props.businessOnly ? businessFeatures : premiumFeatures
})
const modalTitle = computed(() => 'Upgrade Plan')

const formatNumber = (num: number) => {
  return new Intl.NumberFormat('id-ID').format(num)
}

const calculateSaving = (plan: any) => {
  if (!plan.discountPrice) return 0
  const saving = ((plan.price - plan.discountPrice) / plan.price) * 100
  return Math.round(saving)
}

const closeModal = () => {
  if (isProcessing.value) return
  emit('update:isOpen', false)
  setTimeout(() => {
    currentStep.value = 'PLAN_SELECTION'
    selectedPlanId.value = null
    selectedMethodCode.value = null
    checkoutResult.value = null
    isProcessing.value = false
  }, 300)
}

const goToPaymentMethod = () => {
  if (!selectedPlanDetails.value) return
  selectedMethodCode.value = subscriptionStore.paymentMethods[0]?.code ?? null
  currentStep.value = 'PAYMENT_METHOD'
}

const handlePayment = async () => {
  if (!selectedPlanDetails.value || !canPay.value) return

  isProcessing.value = true
  try {
    const result = await subscriptionStore.initiateCheckout(
      selectedPlanDetails.value.code,
      isMidtrans.value ? null : selectedMethodCode.value,
    )
    if (result.provider === 'payfest') {
      checkoutResult.value = result
      currentStep.value = 'AWAITING_PAYMENT'
      return
    }
    const outcome = await payWithSnap(result.snap_token)
    if (outcome === 'success') {
      await pollForProfileUpdate()
    } else if (outcome === 'pending') {
      errorMessage.value = 'Pembayaran tertunda. Silakan selesaikan pembayaran Anda, lalu lanjutkan dari Riwayat Pembayaran.'
    } else if (outcome === 'error') {
      errorMessage.value = 'Terjadi kesalahan saat pembayaran. Silakan coba lagi.'
    }
  } catch (err: any) {
    errorMessage.value = err.message || 'Gagal memproses pembayaran'
  } finally {
    isProcessing.value = false
  }
}

const checkPaymentStatus = async () => {
  isCheckingStatus.value = true
  try {
    await authStore.fetchUserProfile()
    if (authStore.currentUser?.subscriptionPlan !== 'FREE') {
      currentStep.value = 'SUCCESS'
    } else {
      errorMessage.value = 'Pembayaran belum terdeteksi. Jika sudah membayar, mohon tunggu beberapa saat lalu coba lagi.'
    }
  } finally {
    isCheckingStatus.value = false
  }
}

// The Midtrans webhook lands asynchronously after Snap's onSuccess.
const pollForProfileUpdate = async () => {
  for (let attempt = 0; attempt < 5; attempt++) {
    await authStore.fetchUserProfile().catch(() => undefined)
    if (authStore.currentUser?.subscriptionPlan !== 'FREE') break
    await new Promise(resolve => setTimeout(resolve, 2000))
  }
  currentStep.value = 'SUCCESS'
}

const finishProcess = () => {
  emit('success')
  closeModal()
}

onMounted(() => {
  if (props.isOpen) {
    subscriptionStore.fetchPlans()
    subscriptionStore.fetchPaymentMethods()
  }
})

watch(
  () => props.isOpen,
  (newVal) => {
    if (newVal) {
      subscriptionStore.fetchPlans()
      subscriptionStore.fetchPaymentMethods()
      currentStep.value = 'PLAN_SELECTION'
    }
  },
)
</script>
<style scoped>
.pricing-error-dialog {
  padding: 4px 24px 24px;
}
.pricing-error-dialog p {
  margin: 0 0 20px;
  color: var(--shell-ink);
  font-size: 14px;
}
.pricing-error-dialog footer {
  display: flex;
  justify-content: flex-end;
}
.pricing-error-dialog footer button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 40px;
  padding: 10px 20px;
  border: 1px solid var(--shell-line);
  border-radius: 999px;
  background: var(--shell-ink);
  color: var(--shell-surface);
  font-weight: 700;
  cursor: pointer;
  transition: background .18s ease;
}
.pricing-error-dialog footer button:hover {
  background: var(--shell-grape);
}
</style>
