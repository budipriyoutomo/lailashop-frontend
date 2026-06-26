<template>
  <div class="flex flex-wrap justify-between mt-4 items-center gap-2">
    <div class="text-gray-600">
      Showing {{ startRecord + 1 }} to {{ Math.min(endRecord, totalRecords) }} of
      {{ totalRecords }} {{ entityName }}
    </div>

    <div class="flex gap-2 items-center">
      <Button
        @click="$emit('prev-page')"
        :disabled="currentPage === 1"
        class="px-3 py-1 border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50"
      > <
      </Button>

      <span>Page {{ currentPage }} / {{ totalPages }}</span>

      <Button
        @click="$emit('next-page')"
        :disabled="currentPage === totalPages"
        class="px-3 py-1 border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50"
      >
        >
      </Button>
    </div>

        <div>
            <SelectButton 
                :modelValue="rowsPerPage"
                @update:modelValue="$emit('update:rowsPerPage', $event)"
                :options="rowsPerPageOptions"
                class="p-button-sm"
            />
        </div>
  </div>
</template>

<script setup>
import { defineProps, defineEmits, computed } from 'vue';

// Define the expected properties (props)
const props = defineProps({
  currentPage: {
    type: Number,
    required: true
  },
  totalPages: {
    type: Number,
    required: true
  },
  totalRecords: {
    type: Number,
    required: true
  },
  rowsPerPage: {
    type: Number,
    required: true
  },
  rowsPerPageOptions: {
    type: Array,
    default: () => [5, 10, 25, 50] // Default options for the select dropdown
  },
  entityName: {
    type: String,
    default: 'Records' // e.g., 'Sales', 'Users', 'Products'
  }
});

// Define computed properties for record display
const startRecord = computed(() => (props.currentPage - 1) * props.rowsPerPage);
const endRecord = computed(() => props.currentPage * props.rowsPerPage);

// Define the events this component can emit
defineEmits([
  'prev-page',          // emitted when 'Prev' is clicked
  'next-page',          // emitted when 'Next' is clicked
  'update:rowsPerPage'  // emitted for two-way binding of rowsPerPage (v-model)
]);
</script>