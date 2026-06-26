<script setup>
defineProps({
  title: String,
  value: Array,
  columns: Array,
});

function formatCurrency(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
  }).format(value || 0);
}
</script>

<template>
  <div class="card">
    <div class="font-semibold text-xl mb-4">{{ title }}</div>
    <DataTable
      :value="value"
      class="mt-4"
      stripedRows
      responsiveLayout="scroll"
      :rows="5"
      :paginator="true"
    >
      <Column
        v-for="col in columns"
        :key="col.field"
        :field="col.field"
        :header="col.header"
      >
        <template #body="{ data }">
          <span v-if="col.isCurrency">
            {{ formatCurrency(data[col.field]) }}
          </span>
          <span v-else>
            {{ data[col.field] }}
          </span>
        </template>
      </Column>
    </DataTable>
  </div>
</template>
