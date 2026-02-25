<template>
  <div>
    <h2
      class="pl-2 border-l-4 border-solid border-blue-500 border-t-0 border-r-0 border-b-0"
    >
      大版列表
    </h2>
    <div>
      <TypesettingsTable
        :data="props.typesettingNewList"
      ></TypesettingsTable>
    </div>
  </div>
</template>
<script setup lang="jsx">
import { sourceList } from '@/utils/dataList.jsx'
import { useCol } from '@qiyin/hooks'
import TypesettingsTable from '@/components/TypesettingsTable'

const props = defineProps(['typesettingNewList'])

</script>
