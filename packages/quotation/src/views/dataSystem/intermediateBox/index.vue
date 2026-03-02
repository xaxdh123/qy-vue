<template>
  <div>
    <ListTable
      :cateFlag="false"
      :keyCode="'intermediateBoxCode'"
      title="中间箱列表"
      :buttonFlag="true"
      :tableApi="BoxConfigAPI.getBoxList"
      @append="openAdd"
      @delList="deleteList"
      ref="listTable"
      :cacheApi="RefreshCacheAPI.iboxConfigSynRegister"
      :cacheFlag="true"
      hasPermi="quotation:intermediateBox:"
      ><template #cols="{ getData }">
        <el-table-column
          label="编码"
          property="intermediateBoxCode"
          show-overflow-tooltip
          align="center"
        />

        <el-table-column
          property="intermediateBoxName"
          label="名称"
          show-overflow-tooltip
          align="center"
        />
        <el-table-column
          property="intermediateBoxValue"
          label="内容"
          align="center"
        />
        <el-table-column
          property="intermediateBoxType"
          label="类型"
          align="center"
        >
          <template #default="{ row }">
            <span>{{ getTypeName(row.intermediateBoxType) }}</span>
          </template>
        </el-table-column>

        <cols /> </template
    ></ListTable>
    <el-dialog
      v-model="addFlag"
      :title="title"
      @open="open"
      @close="close"
      width="350px"
      draggable
      close-on-press-escape
      align-center
      append-to-body
      z-index="2000"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="80px"
        label-position="right"
      >
        <el-form-item label="名称" prop="intermediateBoxName">
          <el-input v-model="form.intermediateBoxName" />
        </el-form-item>
        <el-form-item label="编码" prop="intermediateBoxCode">
          <el-input
            v-model="form.intermediateBoxCode"
            :disabled="editData != null"
          />
        </el-form-item>
        <el-form-item label="内容" prop="intermediateBoxValue">
          <el-input v-model="form.intermediateBoxValue" />
        </el-form-item>
        <el-form-item label="类型" prop="intermediateBoxType">
          <el-select v-model="form.intermediateBoxType" clearable>
            <el-option
              v-for="item in category"
              :key="item.globalKey"
              :label="item.globalValue"
              :value="item.globalKey"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <el-row justify="center">
        <el-button
          type="primary"
          @click="submit"
          style="width: 70%"
          v-loading="submitLoading"
          >提交</el-button
        ></el-row
      >
    </el-dialog>
  </div>
</template>
<script setup name="IntermediateBox">
import { ref, reactive } from 'vue'
import BoxConfigAPI from '@/api/__generated__/BoxConfig'
import ListTable from '@/components/ListTable'
import GlobalAPI from '@/api/__generated__/Global'
import RefreshCacheAPI from '@/api/__generated__/RefreshCache'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRoute } from 'vue-router'
import { useHeight, useCol } from '@qiyin/hooks'
const addFlag = ref(false)
const title = ref('')
const editData = ref()
const formRef = ref()
const category = ref([])
const listTable = ref()
const route = useRoute()
const submitLoading = ref(false)
const form = reactive({
  intermediateBoxCode: '',
  intermediateBoxName: '',
  intermediateBoxValue: '',
  intermediateBoxType: ''
})
const rules = reactive({
  intermediateBoxName: [
    {
      required: true,
      message: '缺少名称',
      trigger: 'blur'
    }
  ],
  intermediateBoxType: [
    {
      required: true,
      message: '缺少类型',
      trigger: 'blur'
    }
  ],
  intermediateBoxCode: [
    {
      required: true,
      message: '缺少编码',
      trigger: 'blur'
    }
  ]
})
const init = async () => {
  if (route.query.code) {
    const body = {
      page: 1,
      pageSize: 20,
      conditions: route.query.code,
      code: '',
      category: [],
      type: '',
      required: '',
      togetherType: '',
      orgCode: ''
    }
    const res = await BoxConfigAPI.getBoxList(body)
    edit(res.data.records[0])
  }
}
const openAdd = () => {
  addFlag.value = true
  title.value = '新增中间箱'
  editData.value = null
}
const edit = (row) => {
  editData.value = row
  addFlag.value = true
  title.value = '编辑中间箱'
}
const open = () => {
  if (editData.value) {
    Object.assign(form, editData.value)
  } else {
    for (let key in form) {
      form[key] = ''
    }
  }
}
const close = () => {
  editData.value = null
  addFlag.value = false
}
const submit = async () => {
  const valid = await formRef.value.validate()
  if (!valid) return false
  submitLoading.value = true
  try {
    if (editData.value) {
      const res = await BoxConfigAPI.updateBoxConfig(form)
      if (res.code == 200) {
        ElMessage({
          message: '编辑成功',
          type: 'success'
        })
      }
    } else {
      const res = await BoxConfigAPI.saveboxConfig(form)

      if (res.code == 200) {
        ElMessage({
          message: '新增成功',
          type: 'success'
        })
      }
    }
    addFlag.value = false
    listTable.value.init()
    submitLoading.value = false
  } catch (e) {
    submitLoading.value = false
  }
}
const getType = async () => {
  const { data } = await GlobalAPI.getGlobalList([3])
  category.value = data
}

getType()
const getTypeName = (val) => {
  let arr = category.value.filter((i) => i.globalKey == val)
  return arr[0].globalValue
}
const deleteList = (val, getData) => {
  ElMessageBox({
    title: '删除中间箱',
    message: '确认要删除吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        // eslint-disable-next-line prefer-const
        let allcode = val.map((item) => item.intermediateBoxCode)

        const res = await BoxConfigAPI.delBatchBoxConfig(allcode)
        if (res.code === 200) {
          instance.confirmButtonLoading = false
          ElMessage.success('删除成功')
          getData()
          done()
        } else {
          ElMessage.error(res.msg)
        }
      } else {
        done()
      }
    }
  })
}
const { cols } = useCol(
  [
    {
      label: '操作',
      type: 'menu',
      menus: [
        {
          permission: ['quotation:intermediateBox:edit'],
          label: '编辑',
          function({ row }) {
            edit(row)
          }
        },

        {
          type: 'danger',
          permission: ['quotation:intermediateBox:delete'],
          label: '删除',
          function({ row }) {
            deleteList([row], listTable.value.init)
          }
        }
      ]
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'foundationMaterials'
  }
)
init()
</script>
<style scoped>
.btn {
  color: #165dff;
  cursor: pointer;
  margin-right: 10px;
}
.del {
  color: red;
  cursor: pointer;
}
.el-select {
  width: 230px;
}
</style>
