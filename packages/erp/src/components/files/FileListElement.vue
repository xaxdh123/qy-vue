<template>
  <tr class="divide-y divide-light-blue-400 text-base hover:bg-gray-100">
    <td>
      <i class="icon bi-folder">
        <img
        class="w-3.5 h-3.5"
          :src="
            'http://localhost:31800/erp/src/assets/icons/svg/' +
            getIconFromFile(file)
          "
          alt=""
        />
      </i>
    </td>
    <td >{{ file.basename }}</td>
    <td class="d-none d-md-table-cell">
      {{ new Date(file.lastmod).toLocaleDateString() }}
    </td>
    <td class="d-none d-md-table-cell">{{file.basename.split('.')[file.basename.split('.').length -1]}} 文件</td>
    <td class="d-none d-sm-table-cell"><ByteCalc :bytes="file.size" /></td>
  </tr>
</template>

<script setup>
import ByteCalc from '@/components/helpers/ByteCalc.vue'
import { defineProps } from 'vue'
import { fileExtensions, defaultIcon } from '@/utils/index'

const props = defineProps({
  file: Object,
  client: Object
})

const getIconFromFile = (file) => {
  const segments = file.basename.split('.')
  if (segments.length < 2) return defaultIcon
  return fileExtensions.get(segments.pop()) ?? defaultIcon
}

const downloadFile = async (file) => {
  await props.client?.getFileContents(file.filename)
}
</script>
