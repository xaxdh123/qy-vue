<template>
  <div>
    <ListTable
      :cateFlag="false"
      :keyCode="'selfDefineFuncCode'"
      title="自定义函数列表"
      :buttonFlag="true"
      :tableApi="SelfDefineConfigAPI.getConfigPage"
      @append="openAdd"
      @delList="deleteList"
      ref="listTable"
      :cacheApi="RefreshCacheAPI.funcSynRegister"
      :cacheFlag="true"
      hasPermi="quotation:function:"
      ><template #cols="{ getData }">
        <el-table-column
          label="编码"
          property="selfDefineFuncCode"
          show-overflow-tooltip
          align="center"
        />

        <el-table-column
          property="selfDefineFuncName"
          label="名称"
          show-overflow-tooltip
          align="center"
        />
        <el-table-column
          property="selfDefineFuncDesc"
          label="函数描述"
          align="center"
        />
        <el-table-column
          property="selfDefineFuncDeclaration"
          label="函数声明"
          align="center"
        />
        <el-table-column
          property="selfDefineFuncExample"
          label="使用例子"
          align="center"
        />

        <cols /> </template
    ></ListTable>
    <el-dialog
      v-model="addFlag"
      :title="title"
      @open="open"
      @close="close"
      width="650px"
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
        <el-form-item label="名称" prop="selfDefineFuncName">
          <el-input v-model="form.selfDefineFuncName" />
        </el-form-item>
        <el-form-item label="编码" prop="selfDefineFuncCode">
          <el-input
            v-model="form.selfDefineFuncCode"
            :disabled="editData != null"
          />
        </el-form-item>
        <el-form-item label="函数描述" prop="selfDefineFuncDesc">
          <el-input
            type="textarea"
            :autosize="true"
            v-model="form.selfDefineFuncDesc"
          />
        </el-form-item>
        <el-form-item label="使用例子" prop="selfDefineFuncExample">
          <el-input v-model="form.selfDefineFuncExample" />
        </el-form-item>
        <el-form-item label="所需参数" prop="params">
          <ElInputTag
            v-model:value="form.params"
            @removeTag="removeTag"
            :placeholder="form.params.length === 0 ? '请输入参数' : ''"
          />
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
<script setup name="Function">
import { ref, reactive, nextTick } from 'vue'
import SelfDefineConfigAPI from '@/api/__generated__/SelfDefineConfig'
import ListTable from '@/components/ListTable'
import RefreshCacheAPI from '@/api/__generated__/RefreshCache'
import { ElMessage, ElMessageBox } from 'element-plus'
import ElInputTag from './InputTag.vue'
import { useRoute } from 'vue-router'
import { useHeight, useCol } from '@qiyin/hooks'
const addFlag = ref(false)
const title = ref('')
const editData = ref()
const formRef = ref()
const route = useRoute()
const listTable = ref()
const submitLoading = ref(false)
const form = reactive({
  selfDefineFuncCode: '',
  selfDefineFuncName: '',
  selfDefineFuncDeclaration: '',
  selfDefineFuncParamCount: '',
  selfDefineFuncDesc: '',
  selfDefineFuncExample: '',
  params: []
})
const rules = reactive({
  selfDefineFuncName: [
    {
      required: true,
      message: '缺少名称',
      trigger: 'blur'
    }
  ],
  selfDefineFuncDeclaration: [
    {
      required: true,
      message: '缺少声明',
      trigger: 'blur'
    }
  ],
  selfDefineFuncCode: [
    {
      required: true,
      message: '缺少编码',
      trigger: 'blur'
    }
  ],
  params: [
    {
      required: true,
      message: '缺少参数',
      trigger: 'blur'
    }
  ]
})

const openAdd = () => {
  addFlag.value = true
  title.value = '新增自定义函数'
  editData.value = null
}
const edit = (row) => {
  editData.value = row
  addFlag.value = true
  title.value = '编辑自定义函数'
}
const open = async () => {
  if (editData.value) {
    const res = await SelfDefineConfigAPI.getConfig({
      code: editData.value.selfDefineFuncCode
    })
    Object.assign(form, res.data)
    const regex = /\(([^)]+)\)/
    let arr = form.selfDefineFuncDeclaration.match(regex)

    let arr2 = arr[1].split(',')

    form.params = arr2
  } else {
    for (let key in form) {
      form[key] = ''
    }
  }
}
const removeTag = (val) => {
  form.params = form.params.filter((i) => i != val)
}
const close = () => {
  editData.value = null
  addFlag.value = false
}
const submit = async () => {
  const valid = await formRef.value.validate()
  if (!valid) return false
  submitLoading.value = true

  const body = {
    ...form,
    selfDefineFuncParamCount: form.params.length,
    selfDefineFuncDeclaration:
      form.selfDefineFuncCode + '(' + form.params.join() + ')'
  }
  try {
    if (editData.value) {
      const res = await SelfDefineConfigAPI.upConfig(body)
      if (res.code == 200) {
        ElMessage({
          message: '编辑成功',
          type: 'success'
        })
      }
    } else {
      const res = await SelfDefineConfigAPI.saveConfig(body)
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
const deleteList = (val, getData) => {
  ElMessageBox({
    title: '删除函数',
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
        let allcode = val.map((item) => item.selfDefineFuncCode)

        const res = await SelfDefineConfigAPI.delConfig(allcode)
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
const init = () => {
  if (route.query.code) {
    nextTick(() => {
      edit({ selfDefineFuncCode: route.query.code })
    })
  }
}
const { cols } = useCol(
  [
    {
      label: '操作',
      type: 'menu',
      menus: [
        {
          permission: ['quotation:function:edit'],
          label: '编辑',
          function({ row }) {
            edit(row)
          }
        },

        {
          type: 'danger',
          permission: ['quotation:function:delete'],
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
<style scoped lang="scss">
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
