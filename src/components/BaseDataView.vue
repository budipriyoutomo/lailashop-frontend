<script setup>
import Button from "primevue/button";
import Skeleton from "primevue/skeleton";

const props = defineProps({
  title: { type: String, default: "Data View" },
  value: { type: Array, default: () => [] },
  columns: { type: Array, default: () => [] }, // [{ field, header, slot? }]
  actions: { type: Array, default: () => [] }, // [{ icon, severity, event }]
  loading: { type: Boolean, default: false },
});

const emit = defineEmits(["action"]);
</script>

<template> 
  <div class="card">
    <div class="flex align-items-center justify-content-between mb-3">
      <h5>{{ title }}</h5>
      <div class="flex gap-2">
        <Button
          v-for="(action, index) in actions"
          :key="index"
          :icon="action.icon"
          :severity="action.severity || 'primary'"
          @click="$emit('action', action.event)"
        />
      </div>
    </div>

    <div v-if="loading" class="p-3">
      <Skeleton width="100%" height="2rem" class="mb-2" v-for="n in 5" :key="n" />
    </div>

    <div v-else>
      <table class="table table-striped table-hover">
        <thead>
          <tr>
            <th v-for="(col, index) in columns" :key="index">{{ col.header }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(data, rowIndex) in value" :key="rowIndex">
            <td v-for="(col, colIndex) in columns" :key="colIndex">
              <template v-if="col.slot">
                <slot :name="col.slot" :data="data"></slot>
              </template>
              <template v-else>{{ data[col.field] }}</template>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-if="value.length === 0" class="text-center p-3">No data available</div>
    </div>
  </div>
</template>
 
