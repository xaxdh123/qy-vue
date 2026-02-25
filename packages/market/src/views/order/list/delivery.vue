<template>
  <qy-dialog
    title="提交自提信息"
    :model-value="props.open"
    destroy-on-close
    draggable
    @opened="init"
    @confirm="submit"
    @cancel="handleClosed"
    width="800px"
    align-center
    append-to-body
    v-loading="loading"
  >
    <div class="w-[400px] mx-auto">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="120px">
        <el-form-item label="选择仓库">
          <el-select
            v-model="form.warehouse"
            placeholder="选择仓库"
            clearable
            style="width: 240px"
            @change="handleChangeWarehouse"
          >
            <el-option
              v-for="ware in wareHouseList"
              :key="ware.id"
              :label="ware.warehouseName"
              :value="ware.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="仓库负责人" prop="managerName">
          <el-input v-model="form.managerName" />
        </el-form-item>
        <el-form-item label="负责人手机号" prop="managerPhone">
          <el-input v-model="form.managerPhone" />
        </el-form-item>
        <el-form-item label="自提柜地址" prop="warehouseAddr">
          <el-input v-model="form.warehouseAddr" type="textarea" rows="4" />
        </el-form-item>
      </el-form>
    </div>
  </qy-dialog>
</template>
<script setup>
import qyDialog from '@qiyin/components/qyDialog'
import { ref, reactive, defineProps, defineEmits } from 'vue'
import { ElMessage, ElButton, ElLink } from 'element-plus'
import { AdminAPI, WarehouseAPI } from '@api/index'
import to from 'await-to-js'
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },

  data: {
    type: Object,
    default: null
  }
})
const emit = defineEmits(['close', 'save'])
const form = reactive({
  warehouse: null, // 选中的仓库对象（用于el-select）
  managerName: '',
  managerPhone: '',
  warehouseAddr: '',
  warehouseId: null
})
const userList = ref([])
const dialogOpen = ref(false)
const formRef = ref(null)
const loading = ref(false)
const dialogOpen2 = ref(false)
const courseList = ref([])
const wareHouseList = ref([])
const rules = reactive({
  managerName: [
    {
      required: true,
      message: '缺少联系人',
      trigger: 'blur'
    }
  ],
  managerPhone: [
    {
      required: true,
      message: '缺少手机号',
      trigger: 'blur'
    },
    {
      pattern: /^((\d{3,4}-)?\d{7,8})$|^(1[3-9]\d{9})$/,
      message: '请输入合法手机号或座机号',
      trigger: 'blur'
    }
  ],
  warehouseAddr: [
    {
      required: true,
      message: '缺少自提柜地址',
      trigger: 'blur'
    }
  ]
})
const init = async () => {
  const res = await AdminAPI.getMarketConfig({ num: 7 })
  if (res.code === 200) {
    res.data.forEach((item) => {
      console.log(item)
      if (item.globalKey === 'GC-COM-MANAGE') {
        form.managerName = item.globalValue
      }
      if (item.globalKey === 'GC-COM-PHONE') {
        form.managerPhone = item.globalValue
      }
    })
  }

  const [err1, res1] = await to(
    WarehouseAPI.getWarehouseList({
      page: 0,
      pageSize: 50,
      code: '',
      conditions: '',
      category: [],
      type: '',
      required: '',
      startTime: '',
      endTime: ''
    })
  )

  if (!err1) {
    wareHouseList.value = res1.data.records
    // 回显：匹配传入仓库 ID 并填充 form
    console.log(props.data)
    if (props.data?.warehouseId) {
      const selected = wareHouseList.value.find(
        (w) => w.id === props.data.warehouseId
      )
      if (selected) {
        form.warehouse = selected
        handleChangeWarehouse(selected.id)
      }
    }
  }
}
const handleClosed = () => {
  emit('close')
}
const submit = async () => {
  const validate = await formRef.value.validate()
  if (!validate) return

  loading.value = true
  try {
    const body = {
      ...form,
      systemOrderNo: props.data.systemOrderNo,
      warehouseId: form.warehouse
    }

    const res = await AdminAPI.submitShipment(body)
    if (res.code === 200) {
      ElMessage.success('提交自提信息成功')
      emit('save')
    }

    loading.value = false
  } catch (e) {
    console.log(e)
    loading.value = false
  }
}

const handleChangeWarehouse = (val) => {
  const warehouse = wareHouseList.value.find((w) => w.id === val)
  if (warehouse) {
    form.managerName = warehouse.managerName
    form.managerPhone = warehouse.managerPhone
    form.warehouseAddr = warehouse.warehouseAddr
  } else {
    form.managerName = ''
    form.managerPhone = ''
    form.warehouseAddr = ''
  }
}
const saveUser = (val) => {
  userList.value = val
  dialogOpen.value = false
}
const saveCourse = (val) => {
  courseList.value = val
  dialogOpen2.value = false
}
</script>
<style scoped lang="scss">
.content-wrapper {
  border: 1px solid #dfdfdf;
  width: 100%;
  border-radius: 4px;
  padding: 0px 8px 3px;
}
</style>
