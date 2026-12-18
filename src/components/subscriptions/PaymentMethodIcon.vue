<template>
  <img
    v-if="src && !failed"
    :src="src"
    alt=""
    class="ml-auto h-8 w-16 shrink-0 rounded bg-white p-1 object-contain"
    @error="failed = true"
  />
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

const props = defineProps<{ src?: string }>()
const failed = ref(false)

watch(() => props.src, () => {
  failed.value = false
})
</script>
