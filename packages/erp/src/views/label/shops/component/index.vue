<template>
  <div class="">
    <div v-if="initLoading">
      <el-skeleton :rows="17" animated />
    </div>
    <div v-else>
      <el-form v-bind="getFormProps()" label-width="110" ref="formRef">
        <div class="mt-4 grid grid-cols-2 gap-x-4 items-start gap-y-2">
          <form-item prop="shopRatio" class="my-5" />
          <form-item
            prop="storeManagerName"
            class="disable my-5 cursor-pointer"
          />
          <form-item prop="shopName" />
          <form-item prop="shopCode" />
          <form-item prop="alipayAuthStatus" />
          <form-item prop="afterOrderDownloadType" />
          <form-item prop="platform" />
          <form-item prop="contacts" />
          <form-item prop="mobile" />
          <form-item prop="refUserNick" />
          <form-item prop="type" />
          <form-item prop="createByName" />
          <form-item prop="merchName" />
          <form-item prop="createTime" />
          <form-item prop="expireDate" />
          <form-item prop="thirdStoreId" />
          <el-form-item label="店员" class="col-span-2 mt-2">
            <div
              class="rounded border border-solid border-gray-300 min-h-[100px] w-full p-1"
            >
              <el-tag
                class="ml-2"
                :closable="!isDetail"
                @close="closeTag(user.userId)"
                v-for="user in salesclerkList"
                :key="user.wxworkId"
                :label="user.userId"
              >
                {{ user?.userName?.slice(0, 5) ?? '' }}
              </el-tag>
              <el-button
                v-if="!isDetail"
                size="small"
                class="ml-2"
                type="success"
                @click="
                  () => {
                    selectOutgoFollowUser = true
                    salesSelect = true
                  }
                "
                >新增</el-button
              >
            </div>
          </el-form-item>
          <el-form-item class="col-span-2" v-if="isDetail">
            <report-data :shop-code="modelForm.shopCode" class="w-full" />
          </el-form-item>
        </div>
      </el-form>
    </div>
    <select-staff
      v-if="selectOutgoFollowUser"
      :open="selectOutgoFollowUser"
      :default-codes="salesclerkList.map((i) => i.userId)"
      @close="selectOutgoFollowUser = false"
      @add="handleSelectFollowUser"
    />
  </div>
</template>
<script setup lang="jsx" name="ShopDetail">
import { useFormItem, useCol, usePageTitle, useReload } from '@qiyin/hooks'
import { useBottomBar } from '@/hooks'
import { timeFormat, amountFormat, amountFormatRatio } from '@qiyin/utils'
import selectStaff from '@/components/SelectStaff/index'
import { ElButton, ElInput, ElMessage } from 'element-plus'
import { ref, computed, toRef } from 'vue'
import { ShopAPI, RequestAPI } from '@api/index'
import to from 'await-to-js'
import { useRoute } from 'vue-router'
import router from '@/router'
import { usePinyin } from '@/hooks'
import report from '../report.vue'
import afterSubmit from '@/hooks/afterSubmit'
import reportData from './reportData'

const useSubmit = afterSubmit()
const route = useRoute()
const salesclerkList = ref([])
const salesSelect = ref(false)
const selectOutgoFollowUser = ref(false)
const formRef = ref(null)
const initLoading = ref(false)
const title = usePageTitle({
  ShopEdit: '店铺编辑',
  ShopDetail: '店铺详情',
  ShopAppend: '新建店铺'
})

const isEdit = computed(() => route.name === 'ShopEdit')
const isDetail = computed(() => route.name === 'ShopDetail')

if (!isDetail.value) {
  useBottomBar((h) => {
    return (
      <div>
        <ElButton type="primary" onClick={submit}>
          提交 
        </ElButton>
      </div>
    )
  })
}

const { formItems, modelForm, getFormProps, formItem } = useFormItem([
  {
    label: '店铺名称',
    key: 'shopName',
    type: 'string',
    props: {
      disabled: isDetail
    },
    rules: [
      {
        required: true,
        message: '请填写店铺名称',
        trigger: 'change'
      }
    ]
  },
  {
    label: 'id号',
    key: 'id'
  },
  {
    label: '店铺编号',
    key: 'shopCode',
    props: {
      disabled: isDetail
    }
  },
  {
    label: '店铺类型',
    key: 'type',
    rules: [
      {
        message: 'type',
        trigger: 'change'
      }
    ],
    props: {
      disabled: isDetail
    }
  },
  {
    label: '授权状态',
    key: 'alipayAuthStatus',
    rules: [
      {
        required: true,
        message: 'type',
        trigger: 'change'
      }
    ],
    props: {
      disabled: isDetail
    }
  },
  {
    label: '售后单下载类型',
    key: 'afterOrderDownloadType',
    // rules: [
    //   {
    //     required: true,
    //     message: 'type',
    //     trigger: 'change'
    //   }
    // ],
    props: {
      disabled: isDetail
    }
  },
  {
    label: '平台名称',
    key: 'platform',
    props: {
      disabled: isDetail
    }
  },
  {
    label: '子平台名称',
    key: 'platformType',
    props: {
      disabled: isDetail
    }
  },
  {
    label: '联系人',
    key: 'contacts',
    rules: [
      {
        required: true,
        message: 'type',
        trigger: 'change'
      }
    ],
    props: {
      disabled: isDetail
    }
  },
  {
    label: '联系电话',
    key: 'mobile',
    rules: [
      {
        required: true,
        message: 'type',
        trigger: 'change'
      }
    ],
    props: {
      disabled: isDetail
    }
  },
  {
    label: '平台账号',
    key: 'refUserNick',
    rules: [
      {
        required: true,
        message: 'type',
        trigger: 'change'
      }
    ],
    props: {
      disabled: isDetail
    }
  },
  {
    label: '创建人',
    key: 'createByName',
    rules: [
      {
        required: true,
        message: 'type',
        trigger: 'change'
      }
    ],
    props: {
      disabled: isDetail
    }
  },
  {
    label: '归属商家',
    key: 'merchName',
    rules: [
      {
        required: true,
        message: 'type',
        trigger: 'change'
      }
    ],
    props: {
      disabled: isDetail
    }
  },
  {
    label: '三方id',
    key: 'thirdStoreId',
    // rules: [
    //   {
    //     required: true,
    //     message: 'type',
    //     trigger: 'change'
    //   }
    // ],
    props: {
      disabled: isDetail
    }
  },
  {
    type: 'date',
    label: '创建时间',
    key: 'createTime',
    rules: [
      {
        required: true,
        message: '创建时间',
        trigger: 'change'
      }
    ],
    props: {
      type: 'datetime',
      disabled: isDetail
    }
  },
  {
    type: 'date',
    label: '店铺到期时间',
    key: 'expireDate',
    rules: [
      {
        required: true,
        message: '店铺到期时间',
        trigger: 'change'
      }
    ],
    props: {
      type: 'datetime',
      disabled: isDetail
    }
  },
  {
    label: '系数',
    key: 'shopRatio',
    type: 'string',
    props: {
      precision: 2,
      placeholder: '请填写数字'
    },
    rules: [
      {
        required: true,
        message: '请填写系数',
        trigger: 'change'
      }
    ],
    render(h, { modelForm }) {
      return (
        <ElInput
          v-model={modelForm.shopRatio}
          class="w-full"
          disabled={isDetail.value}
          v-slots={{
            append: () => `%`
          }}
        />
      )
    }
  },
  {
    label: '联系人',
    key: 'contacts',
    type: 'string',
    props: {
      disabled: isDetail
    },
    rules: [
      {
        required: true,
        message: '请填写联系人',
        trigger: 'change'
      }
    ]
  },
  {
    label: '店长',
    key: 'storeManager',
    type: 'string'
  },
  {
    label: '店长',
    key: 'storeManagerName',
    type: 'string',
    render(h, { modelForm }) {
      return (
        <el-input
          value={modelForm.storeManagerName}
          readonly
          disabled={isDetail.value}
          maxlength="28"
          show-word-limit
          placeholder="请选择店长"
          onClick={() => (selectOutgoFollowUser.value = true)}
        />
      )
    },
    props: {
      disabled: isDetail
    },
    rules: [
      {
        required: true,
        message: '请选择店长',
        trigger: 'change'
      }
    ]
  },
  {
    label: '归属商家',
    key: 'merchName',
    type: 'string',
    props: {
      // type: 'textarea',
      // rows: 4,
      disabled: isDetail
    },
    rules: [
      {
        required: true,
        message: '请填写归属商家',
        trigger: 'change'
      }
    ]
  }
])

const firstLetter = usePinyin(toRef(modelForm, 'shopName'))
watch(firstLetter, () => {
  if (route.name !== 'ShopEdit') {
    modelForm.shopCode = firstLetter.value
  }
})

function handleSelectFollowUser(val) {
  if (salesSelect.value) {
    const curIndex = salesclerkList.value.findIndex(
      (el) => el.userId === val.userId
    )
    if (curIndex > -1) {
      return ElMessage.warning('选项重复')
    }
    salesclerkList.value.push(...val)
    // 根据 userId 进行去重
    const uniqueUserMap = new Map()
    salesclerkList.value.forEach(item => {
      if (!uniqueUserMap.has(item.userId)) {
        uniqueUserMap.set(item.userId, item)
      }
    })
    salesclerkList.value = Array.from(uniqueUserMap.values())
    salesSelect.value = false
    selectOutgoFollowUser.value = false
  } else {
    modelForm.storeManager = val[0].userId
    modelForm.storeManagerName = val[0].nickName
    selectOutgoFollowUser.value = false
  }
}

function closeTag(val) {
  salesclerkList.value = salesclerkList.value.filter((el) => el.userId !== val)
}

async function init() {
  initLoading.value = true
  if (isEdit.value || isDetail.value) {
    if (!route.query.id) return ElMessage.error('未找到店铺id信息')
    const res = await ShopAPI.getErpShopDetail({
      id: route.query.id
    })
    for (const p in modelForm) {
      modelForm[p] = res.data?.[p] ?? ''
    }
    modelForm.shopRatio = amountFormatRatio(modelForm.shopRatio / 100)
    salesclerkList.value = res.data.userShopList
    let array = []
    salesclerkList.value.forEach((item) => {
      let arr = array.filter((i) => i.userId == item.userId)
      if (arr.length == 0) {
        array.push(item)
      }
    })
    salesclerkList.value = array
  }
  initLoading.value = false
}

async function submit() {
  const valid = await formRef.value.validate()
  if (!valid) return
  if (!isEdit.value) {
    const [err, res] = await to(
      ShopAPI.saveErpShop({
        ...modelForm,
        shopRatio: Math.round(modelForm.shopRatio * 100),
        userId: salesclerkList.value.map((val) => val.userId)
      })
    )
    if (!err) {
      ElMessage.success('新建成功')
      // router.push({ name: 'Shop' })
      useSubmit({ to: 'Shop' })
    }
  } else {
    const [err, res] = await to(
      ShopAPI.updateErpShop({
        ...modelForm,
        shopRatio: Math.round(modelForm.shopRatio * 100),
        userId: salesclerkList.value.map((val) => val.userId)
      })
    )
    if (!err) {
      ElMessage.success('编辑成功')
      // router.push({ name: 'Shop' })
      useSubmit({ to: 'Shop' })
    }
  }
}

useReload('id', init)
init()
</script>
