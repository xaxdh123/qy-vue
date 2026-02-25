<template>
  <tr
    @click="$router.push(`#${file.filename}`)"
    class="border-b text-base hover:bg-gray-100 "
  >
    <td class="p-0 border-0">
      <i class="icon bi-folder">
        <img
          class="w-3.5 h-3.5"
          src="../../assets/icons/svg/file-file.svg"
          alt=""
        />
      </i>
    </td>
    <td class="p-0 border-0">{{ file.basename }}</td>
    <td class="p-0 border-0">
      {{ new Date(file.lastmod).toLocaleDateString() }}
    </td>
    <td class="p-0 border-0">文件夹</td>
    <td class="p-0 border-0"></td>
  </tr>
</template>

<script setup lang="ts">
import { defineProps } from 'vue'

defineProps({
  file: Object
})
</script>

<style lang="scss">
.file {
  color: inherit !important;
  text-decoration: inherit !important;
  cursor: pointer;
  &:hover {
    color: inherit !important;
  }
}
</style>
