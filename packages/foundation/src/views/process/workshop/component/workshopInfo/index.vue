<template>
  <div>
    <h3>工序信息</h3>
    <div class="space-y-4">
      <div>
        <relate-process :detail="detail" @change="getrelate" :detailSetup="props.detailSetup"/>
      </div>
      <div>
        <staff :detail="detail" @change="getstaff" :detailSetup="props.detailSetup"/>
      </div>
      <div>
        <select-address :detail="detail" @change="getAddress" :detailSetup="props.detailSetup"/>
      </div>
    </div>
  </div>
</template>

<script setup>
import relateProcess from './relateProcess'
import staff from './staff'
import selectAddress from './selectAddress.vue'
const relateProcessData = ref([])
const workshopUserIds = ref([])
const factoryAddressId = ref(null)
const relateProcessDataSetup = ref([])
const workshopUserIdsSetup = ref([])
const workshopaddressSetup = ref([])

function getrelate(val) {
  relateProcessData.value = val.map((i) => i.craftProcessCode)
  relateProcessDataSetup.value = val
}

function getstaff(val) {
  workshopUserIds.value = val.map((i) => i.userId)
  workshopUserIdsSetup.value = val
}
function getAddress(val){
  workshopaddressSetup.value = val
  factoryAddressId.value = val[0]?.factoryAddressId
}
const props = defineProps({
  detail: {
    type: Object,
    default: null
  },
  detailSetup: {
    type: Object,
    default: null
  }
})

defineExpose({
  valid() {
    return true
  },
  getForm() {
    return {
      workshopUserIds: workshopUserIds.value,
      processCodes: relateProcessData.value,
      factoryAddressId:factoryAddressId.value
    }
  },
  getSetup() {
    return {
      relateProcessData: relateProcessDataSetup.value,
      workshopUserIdsSetup: workshopUserIdsSetup.value,
      workshopaddressSetup:workshopaddressSetup.value
    }
  }
})
</script>
