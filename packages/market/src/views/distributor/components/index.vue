<template>
  <div class="app-container">
    <el-row
      ><el-col :span="22" style="margin: 0 auto">
        <div class="w-40 ml-20">
          <router-link
            to="distributorList"
            style="display: flex"
            class="hover:text-blue-500 transition-colors ml-2"
          >
            <el-icon :size="24" style="margin: auto">
              <Back />
            </el-icon>
            <h2>
              {{
                route.name === 'AppendDistributor'
                  ? '新增分销商'
                  : route.name === 'EditDistributor'
                    ? '编辑分销商'
                    : '分销商详情'
              }}
            </h2>
          </router-link>
        </div></el-col
      ></el-row
    >

    <el-form ref="formRef" :label-width="100" :rules="rules" :model="form">
      <el-row>
        <el-col :span="2"></el-col>
        <el-col :span="8">
          <el-form-item label="名称" prop="distributorName">
            <el-input
              ref="formRefName"
              v-model="form.distributorName"
              :disabled="onlyready"
              autofocus
              maxlength="28"
              show-word-limit
              @input="capitalize"
              placeholder="请输入名称"
            />
          </el-form-item>
          <el-form-item label="状态" prop="curStatus">
            <el-radio-group v-model="form.curStatus" :disabled="onlyready">
              <el-radio :label="0" size="large"> 启用 </el-radio>
              <el-radio :label="-1" size="large"> 禁用 </el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="2"></el-col>
        <el-col :span="8">
          <el-form-item label="编码" prop="distributorCode">
            <el-input
              v-model="form.distributorCode"
              :disabled="onlyready || route.name == 'EditDistributor'"
              placeholder="输入名称后自动填充"
              maxlength="28"
              show-word-limit
            >
              <template #prepend> FX- </template>
            </el-input>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <el-row justify="end">
      <div>
        <el-button
          type="primary"
          @click="dialogOpen = true"
          :disabled="onlyready"
          >新增</el-button
        >
        <el-button type="danger" @click="batchesProduct" :disabled="onlyready"
          >批量删除</el-button
        >
      </div>
      <el-col :span="4"></el-col>
    </el-row>
    <el-row>
      <el-col :span="3"></el-col>
      <el-col :span="17"
        ><el-table
          ref="multipleTableRef"
          :data="tableData"
          style="width: 100%; margin-top: 20px"
          @selection-change="handleSelectionChange"
          :border="true"
          height="500px"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column label="用户编码" property="userId" />

          <el-table-column property="userName" label="用户名称" />

          <el-table-column label="操作"
            ><template #default="{ row }">
              <div @click="del(row)" class="text-red-600 cursor-pointer">
                删除
              </div>
            </template></el-table-column
          >
        </el-table></el-col
      ></el-row
    >
    <el-dialog
      v-model="loadSetupDialog"
      title="加载保存内容"
      width="300px"
      draggable
    >
      <span>是否加载上次保存的内容</span>
      <template #footer>
        <span class="dialog-footer">
          <el-button
            type="danger"
            @click="
              () => {
                removeSetup()

                loadSetupDialog = false
              }
            "
            >舍弃</el-button
          >
          <el-button
            type="primary"
            @click="
              () => {
                loadSetup()
                loadSetupDialog = false
              }
            "
          >
            加载
          </el-button>
        </span>
      </template>
    </el-dialog>

    <SelectStaff
      v-if="dialogOpen"
      :open="dialogOpen"
      :defaultCodes="tableData.map((i) => i.userId)"
      @close="dialogOpen = false"
      @add="saveUser"
    ></SelectStaff>
  </div>
</template>
<script setup>
import { ref, reactive, onActivated, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { customPinyin, pinyin } from 'pinyin-pro'
import { useBottomBar, usePinyin } from '@qiyin/hooks'
import { ElMessage, ElButton, ElLink } from 'element-plus'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import afterSubmit from '@/hooks/afterSubmit.ts'
import { AdminAPI } from '@api/index'
import SelectStaff from '@qiyin/components/SelectStaff'
const route = useRoute()
const router = useRouter()
const form = reactive({
  distributorCode: '',
  distributorName: '',
  curStatus: 0
})

const tableData = ref([])
const submitLoading = ref(false)
const loadSetupDialog = ref(false)
const isCopyValue = ref(false)
const isSubmit = ref(false)
const formRef = ref(false)
const useSubmit = afterSubmit()
const selection = ref([])
const dialogOpen = ref(false)
const onlyready = computed(() => route.name === 'DetailDistributor')
const rules = reactive({
  distributorName: [
    {
      required: true,
      message: '缺少名称',
      trigger: 'blur'
    }
  ],

  distributorCode: [
    {
      required: true,
      message: '缺少编码',
      trigger: 'blur'
    }
  ]
})

const capitalize = (val) => {
  if (route.name == 'AppendDistributor') {
    let code = pinyin(val, { pattern: 'first', type: 'array' }).join('')
    form.distributorCode = pinyin(code, {
      toneType: 'none'
    })
      .replace(/\s/g, '')
      .toUpperCase()
  }
}
const save = async () => {
  const validate = await formRef.value.validate()
  if (!validate) return
  const body = {
    ...form,
    userIdList: tableData.value.map((i) => i.userId)
  }

  if (!body.distributorCode.includes('FX-')) {
    body.distributorCode = 'FX-' + body.distributorCode
  }

  if (route.name == 'AppendDistributor') {
    const res = await AdminAPI.saveDistributor(body)

    if (res.code == 200) {
      useSubmit({ to: 'DistributorList' })
      ElMessage.success('新增成功')
    }
  } else {
    const res = await AdminAPI.updateDistributorRel(body)

    if (res.code == 200) {
      isSubmit.value = true
      ElMessage.success('编辑成功')
      router.push({ path: 'distributorList' })
    }
  }
}

const init = async () => {
  if (route.name === 'AppendCourse' && localStorage.getItem('distributor')) {
    loadSetupDialog.value = true
  }

  if (route.query.code) {
    isCopyValue.value = route.query.code
    const res = await AdminAPI.getDistributorDetail({ code: route.query.code })
    res.data.courseCode = res.data.distributorCode.split('FX-')[1]
    Object.assign(form, res.data)
    let arr = Object.keys(res.data.userRelMap)
    let array = []
    arr.map((item) => {
      let obj = {
        userId: Number(item),
        userName: res.data.userRelMap[item]
      }

      array.push(obj)
    })

    tableData.value = array
  }
}
const saveData = () => {
  localStorage.setItem('distributor', JSON.stringify(form))
  ElMessage({
    message: '保存成功',
    type: 'success'
  })
}

const loadSetup = () => {
  let data = localStorage.getItem('distributor')
  Object.assign(form, JSON.parse(data))
}
const removeSetup = () => {
  localStorage.removeItem('distributor')
}
init()
useBottomBar((h) => {
  return route.name === 'DetailDistributor'
    ? null
    : h(
        'div',
        {
          style: {
            display: 'flex',
            paddingLeft: '30px'
          }
        },
        [
          h(
            ElButton,
            {
              type: 'primary',
              loading: submitLoading.value,
              onClick() {
                save()
              }
            },
            { default: () => '提交' }
          ),
          h(
            ElButton,
            {
              onClick() {
                saveData()
              }
            },
            { default: () => '保存' }
          )
        ]
      )
})
onActivated(() => {
  if (route.name !== 'AppendDistributor') {
    if (isCopyValue.value !== route.query.code) {
      isCopyValue.value = route.query.code
      init()
    } else {
      if (isSubmit.value) {
        init()
      }
    }
  } else {
    if (route.query.category) {
      form.courseCateCode = route.query.category
    }
  }
})
const handleSelectionChange = (val) => {
  selection.value = val
}
const saveUser = (val) => {
  dialogOpen.value = false
  tableData.value = val
}
const batchesProduct = () => {
  selection.value.map((item) => {
    tableData.value = tableData.value.filter((i) => i.userId !== item.userId)
  })
}

const del = (val) => {
  tableData.value = tableData.value.filter((i) => i.userId !== val.userId)
}
</script>
