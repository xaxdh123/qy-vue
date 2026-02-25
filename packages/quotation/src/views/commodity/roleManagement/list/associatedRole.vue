<template>
  <el-dialog
    :model-value="props.open"
    width="960px"
    title="用户角色关联策略类型"
    draggable
    @closed="close"
    align-center
    append-to-body
    z-index="2000"
  >
    <div>
      <div class="table-controls">
        <el-form>
          <el-form-item label="用户角色" label-width="100px">
            <el-input
              v-model="form.strategyTypeName"
              clearable
              disabled
              placeholder="角色名称"
              @keydown.enter="getWorkshopList({ page: 1 })"
              @clear="getWorkshopList({ page: 1 })"
            />
          </el-form-item>
          <el-form-item
            label="关联策略类型"
            class="align-middle"
            label-width="100px"
          >
            <el-select
              class="w-full"
              v-model="form.strategyTypeCode"
              placeholder="请选择关联策略类型"
            >
              <el-option
                v-for="item in options"
                :key="item.strategyTypeCode"
                :label="item.strategyTypeName"
                :value="item.strategyTypeCode"
              />
            </el-select>
          </el-form-item>
        </el-form>
      </div>
      <div class="flex justify-center w-full mt-10">
        <el-button type="primary" class="w-[250px]" @click="submit">
          确定
        </el-button>
      </div>
    </div>
    <div style="margin-top: 180px">
      <Log :code="form.roleKey"></Log>
    </div>
  </el-dialog>
</template>
<script setup lang="ts">
import Pagination from '@qiyin/components/Pagination'
import { RoleStrategyAPI } from '@api/index'
import { useHeight } from '@qiyin/hooks'
import { ref, reactive, withDefaults, defineEmits } from 'vue'
import type { CodeTemplate } from '@qiyin/types'
import Log from '@/components/Log'
type PropsType = {
  open: boolean
  /**
   * 默认选中的车间编码
   */
  dataList: CodeTemplate[]
  isEdit?: boolean
}

const props = withDefaults(defineProps<PropsType>(), {
  open: false,
  isEdit: false,
  dataList: () => []
})
const emit = defineEmits()
const run = props.isEdit
  ? RoleStrategyAPI.upStrategyRole
  : RoleStrategyAPI.saveStrategy
const form = reactive(
  props.dataList
    ? { ...props.dataList, strategyTypeName: props.dataList.roleName }
    : {
        strategyTypeCode: '',
        strategyTypeName: '',
        curStatus: 0,
        sortNo: 0,
        isDel: 0,
        roleKey: '',
        roleName: ''
      }
)
const queryForm = reactive({
  page: 1,
  pageSize: 10,
  category: '',
  conditions: ''
})

const options = ref([])
const keyValue = ref()

async function getWorkshopList(pagination?: { page: number }) {
  queryForm.page = pagination?.page || queryForm.page
  const body = {
    ...queryForm
  }
  const res = await (RoleStrategyAPI.getStrategyList as any)(body)
  options.value = res.data
  return res
}

async function submit() {
  let body: any = ''

  body = form
  if (props.dataList.strategyTypeCode) {
    const res = await RoleStrategyAPI.upStrategyRole(body)
    if (res.code === 200) emit('saveData')
  } else {
    const res = await RoleStrategyAPI.saveStrategy(body)
    if (res.code === 200) emit('saveData')
  }
}
const close = () => {
  emit('close')
}
getWorkshopList()
</script>
