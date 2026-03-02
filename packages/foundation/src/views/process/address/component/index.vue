<template>
  <div class="mx-auto w-9/12">
    <router-link
      v-if="!props.showSubmit"
      :to="{ name: 'Address' }"
      class="my-4 inline-flex items-center hover:text-blue-500 transition-colors"
    >
      <el-icon :size="24" class="mr-2">
        <Back />
      </el-icon>
      <h2 class="my-0">
        {{ title }}
      </h2>
    </router-link>
    <h2 v-else>新增地址</h2>
    <div v-if="!!initLoading">
      <el-skeleton :rows="17" animated />
    </div>
    <div v-else class="mt-8">
      <el-form
        ref="formRef"
        :label-width="80"
        :rules="rules"
        :model="form"
        label-position="right"
      >
        <div class="grid grid-cols-2 gap-x-20 items-start">
          <el-form-item label="名称" prop="factoryAddressName">
            <el-input
              ref="formRefName"
              v-model="form.factoryAddressName"
              :disabled="isDetail"
              autofocus
              maxlength="28"
              show-word-limit
              placeholder="请输入名称"
            />
          </el-form-item>
          <el-form-item label="负责人" prop="administrator">
            <el-input
              v-model="form.administrator"
              placeholder="请输入负责人"
              :disabled="isDetail"
            />
          </el-form-item>
          <el-form-item label="省市区" prop="region">
            <el-cascader
              v-model="form.region"
              class="w-full"
              :disabled="isDetail"
              :options="regionData"
              placeholder="选择分类"
            />
          </el-form-item>
          <el-form-item label="联系电话" prop="adminPhone">
            <el-input
              v-model="form.adminPhone"
              placeholder="请输入联系电话"
              :disabled="isDetail"
            />
          </el-form-item>
          <el-form-item label="邮编" prop="addressPostno">
            <el-input
              v-model="form.addressPostno"
              placeholder="选择地址自动填充或手动输入邮编"
              :disabled="isDetail"
            />
          </el-form-item>
          <el-form-item label="详细地址" prop="addressDetail">
            <el-input
              v-model="form.addressDetail"
              placeholder="请输入详细地址"
              :disabled="isDetail"
            />
          </el-form-item>
          <el-form-item label="状态" prop="curStatus">
            <el-radio-group
              v-model="form.curStatus"
              :disabled="isDetail"
              style="margin: -4px 20px"
            >
              <el-radio :label="0" size="large"> 启用 </el-radio>
              <el-radio :label="-1" size="large"> 禁用 </el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="排序" prop="sortNo">
            <el-input v-model="form.sortNo" :disabled="isDetail" />
          </el-form-item>
          <el-form-item label="备注" prop="remark">
            <el-input
              v-model="form.remark"
              :rows="4"
              :disabled="isDetail"
              type="textarea"
              maxlength="100"
              show-word-limit
              placeholder="请输入备注，可不填"
            />
          </el-form-item>
        </div>
        <logItem
          v-if="props.isDetailLog"
          :conditions="form.factoryAddressName"
        />
      </el-form>
    </div>
    <div class="text-center mt-5">
      <el-button
        v-if="!isDetail"
        type="primary"
        class="w-96"
        :loading="loading"
        @click="submit"
      >
        提交
      </el-button>
    </div>
  </div>
</template>
<script setup>
// import { GlobalAPI, AddressAPI } from '@/api/system'
import { GlobalAPI, AddressAPI } from '@api/index'
import { useReload, usePageTitle, afterSubmit } from '@/hooks'
import { CODE_ENUM, ROUTE_NAME_ENUM } from '@/utils/enum'
import { regionData, CodeToText, TextToCode } from 'element-china-area-data'
import { getPostcode } from '@/utils/postcode'
import { useRequest } from 'vue-request'
import { ElMessage } from 'element-plus'
import logItem from '@/components/Log'
import to from 'await-to-js'

const useSubmit = afterSubmit()
const props = defineProps({
  showSubmit: {
    type: Boolean,
    default: false
  },
  // 只有详情时才显示日志
  isDetailLog:{
    type: Boolean,
    default: false
  }
})

const title = usePageTitle({
  [ROUTE_NAME_ENUM.FACTORY_ADDRESS_EDIT_ROUTE]: '工厂编辑',
  [ROUTE_NAME_ENUM.FACTORY_ADDRESS_DETAIL_ROUTE]: '工厂详情',
  [ROUTE_NAME_ENUM.FACTORY_ADDRESS_APPEND_ROUTE]: '新增工厂'
})

const router = useRouter()
const route = useRoute()
const isEdit = computed(
  () => route.name === ROUTE_NAME_ENUM.FACTORY_ADDRESS_EDIT_ROUTE
)
const isDetail = computed(
  () => route.name === ROUTE_NAME_ENUM.FACTORY_ADDRESS_DETAIL_ROUTE
)

useReload('factoryAddressId', init)

const { loading, run, data, error } = useRequest(
  isEdit.value ? AddressAPI.updateAddress : AddressAPI.saveAddress
)

const initLoading = ref(true)
const detail = ref(null)
const formRef = ref(null)
const form = reactive({
  administrator: '',
  addressPostno: '',
  factoryAddressName: '',
  adminPhone: '',
  remark: '',
  sortNo: 0,
  curStatus: 0,
  addressDetail: '',
  region: []
})

const rules = reactive({
  administrator: [
    {
      required: true,
      message: '缺少负责人',
      trigger: 'blur'
    }
  ],
  factoryAddressName: [
    {
      required: true,
      message: '缺少工厂名称',
      trigger: ['blur', 'change']
    }
  ],
  region: [
    {
      required: true,
      message: '缺少省市区',
      trigger: ['blur', 'change']
    }
  ],
  adminPhone: [
    {
      required: true,
      message: '缺少联系电话',
      trigger: ['blur', 'change']
    },
    {
      pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/,
      required: true,
      message: '联系电话格式不正确',
      trigger: ['blur']
    }
  ],
  addressPostno: [
    {
      required: true,
      message: '缺少邮编',
      trigger: ['blur', 'change']
    }
  ],
  curStatus: [
    {
      required: true,
      message: '缺少状态',
      trigger: ['blur', 'change']
    }
  ],
  addressDetail: [
    {
      required: true,
      message: '缺少详细地址',
      trigger: ['blur', 'change']
    }
  ],
  sortNo: [
    {
      required: true,
      message: '缺少排序',
      trigger: ['blur', 'change']
    }
  ],
  remark: [
    {
      message: '缺少备注',
      trigger: 'blur'
    }
  ]
})

defineExpose({
  valid: async () => {
    return formRef.value?.validate()
  },
  getForm: () => ({
    ...form,
    craftProcessCode: `${CODE_ENUM.PROCESS_CODE}-${form.craftProcessCode}`,
    craftProcessCateCode: form.craftProcessCateCode.at(-1)
  })
})

// const firstLetter = usePinyin(toRef(form, 'craftProcessName'))
// watch(firstLetter, () => {
//   if (!isEdit.value) {
//     form.craftProcessCode = firstLetter.value
//     formRef.value?.validateField(['craftProcessCode'])
//   }
// })

watch(
  () => form.region,
  () => {
    if (!form.region) return
    const [province, city, county] = form.region.map((code) => CodeToText[code])
    const postcode = getPostcode({
      province,
      city,
      county
    })
    form.addressPostno = postcode ?? ''
  }
)

async function init() {
  if (isEdit.value || isDetail.value) {
    if (!route.query.factoryAddressId) return ElMessage.error('未找到工厂ID')
    const res = await AddressAPI.getDetails({
      factoryAddressId: route.query.factoryAddressId
    })
    const target = res.data
    if (!target) return ElMessage.error('未找到对应地址')
    detail.value = target
    for (const key in form) {
      form[key] = target[key]
    }
    form.factoryAddressId = target.factoryAddressId
    form.updateVersion = target.updateVersion
    let dep = TextToCode
    form.region = [
      target.addressProvince,
      target.addressCity,
      target.addressArea
    ].map((i) => {
      dep = dep[i]
      return dep?.code
    })
  }
  initLoading.value = false
}
const emit = defineEmits(['on-submit'])

async function submit() {
  if (!formRef.value) return
  const valid = await formRef.value.validate()
  if (!valid) return
  const post = { ...form }
  const [addressProvince, addressCity, addressArea] = post.region.map(
    (code) => CodeToText[code]
  )
  delete post.region
  const res = await run({
    ...post,
    addressProvince,
    addressCity,
    addressArea
  })

  if (error.value) return
  ElMessage.success('更新地址成功')
  if (props.showSubmit) {
    emit('on-submit')
  } else {
    useSubmit({to:ROUTE_NAME_ENUM.FACTORY_ADDRESS_ROUTE})
    // router.push({ name: ROUTE_NAME_ENUM.FACTORY_ADDRESS_ROUTE })
  }
}

init()
</script>
