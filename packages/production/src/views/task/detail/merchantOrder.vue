<template>
  <div>
    <div v-if="!loading" class="p-5 flex justify-center items-center flex-col">
      <div class="w-[600px]">
        <div class="font-bold">
          外发任务单号: {{ route.query.merchantOrder }}
        </div>
        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          class="mt-6"
          label-width="100"
        >
          <el-form-item label="外发厂家" prop="outgoMerchantId" class="w-full">
            <el-select
              v-model="form.outgoMerchantId"
           
              v-loading="getMerchantLoading"
              class="[&_.circular]:!w-[20px] w-full"
            >
              <el-option
                v-for="merchant in outgoMerchant"
                :key="merchant.outgoMerchantId"
                :label="merchant.outgoMerchantName"
                :value="merchant.outgoMerchantId"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="完成人员" prop="outgoFollowUser">
            <el-input
              class="w-full"
              :value="form.outgoFollowUser?.userName"
              placeholder="请选择跟单人"
              @click="selectOutgoFollowUser = true"
            >
            </el-input>
          </el-form-item>

          <!-- <div class="text-red-500 font-bold text-sm text-center w-full mb-2">
          * 完成工序,外发事项 2项需任填一项
        </div>
        <div class="rounded mb-2">
          <el-form-item label="外发事项" prop="completeAction">
            <el-input
              v-model="form.completeAction"
              placeholder="e.g:运费(可不填)"
            >
            </el-input>
          </el-form-item>
          <el-form-item label="完成工序" prop="completeProcess"> </el-form-item>
        </div> -->
          <el-tabs
            v-model="activeName"
            stretch
            class="demo-tabs"
            type="border-card"
            @tab-click="handleClick"
          >
            <el-tab-pane label="工序" name="first">
              <div>
                <div>材料</div>
                <el-table
                  :data="merchantOrderDetail.sourceList"
                  style="width: 100%"
                  row-key="sourceCode"
                  ref="sourceTableRef"
                  border
                >
                  <el-table-column
                    type="selection"
                 
                    width="55"
                  />
                
                  <el-table-column prop="sourceName" label="材料名称" />
                  <el-table-column prop="sourceRealCount" label="数量  ">
                    <template #default="{ row, $index }">
                      <div
                        v-if="!row.flag"
                        class="flex items-center justify-between"
                      >
                        <span>{{ row.sourceRealCount }}</span>
                        <el-icon
                       
                          class="cursor-pointer"
                          @click="editSourceNum(row, $index)"
                          ><Edit
                        /></el-icon>
                      </div>
                      <div v-else class="flex items-center">
                        <el-input
                          ref="inputRef1"
                          v-model="row.num"
                          placeholder="请输入数量"
                          @blur="
                            () => {
                              row.flag = false
                              row.sourceRealCount = row.num
                            }
                          "
                        ></el-input>
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column prop="outgoFeeRecord" label="额外费用  ">
                    <template #default="{ row, $index }">
                      <div
                        v-if="!row.flag2"
                        class="flex items-center justify-between"
                      >
                        <span>{{ row.outgoFeeRecord }}</span>
                        <el-icon
                          class="cursor-pointer"
                          @click="editSourcePrice(row, $index)"
                          ><Edit
                        /></el-icon>
                      </div>
                      <div v-else class="flex items-center">
                        <el-input
                          ref="inputRef2"
                          v-model="row.num2"
                          placeholder="请输入数量"
                          @blur="
                            () => {
                              row.flag2 = false
                              row.outgoFeeRecord = row.num2
                            }
                          "
                        ></el-input>
                      </div>
                    </template>
                  </el-table-column>
                </el-table>

                <div>工序</div>
                <el-table
                  :data="merchantOrderDetail.taskOrderVoList"
                  style="width: 100%"
                  row-key="processCode"
                  ref="processTableRef"
                  border
                >
                  <el-table-column type="selection" width="55" :selectable="selectable" />
                
                  <el-table-column prop="processName" label="工序名称" />
                  <el-table-column
                    prop="taskOrderPlanOutputCount"
                    label="数量  "
                  >
                    <template #default="{ row, $index }">
                      <div
                        v-if="!row.flag"
                        class="flex items-center justify-between"
                      >
                        <span>{{ row.taskOrderRealInputCount }}</span>
                        <el-icon
                         v-if="row.taskOrderStatus !== 26"
                          class="cursor-pointer"
                          @click="editProcessNum(row, $index)"
                          ><Edit
                        /></el-icon>
                      </div>
                      <div v-else class="flex items-center">
                        <el-input
                          ref="inputRef3"
                          v-model="row.num"
                          placeholder="请输入数量"
                          @blur="
                            () => {
                              row.flag = false
                              row.taskOrderRealInputCount = row.num
                            }
                          "
                        ></el-input>
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column
                    prop="outgoFeeRecord"
                    label="额外费用  "
                  >
                    <template #default="{ row, $index }">
                      <div
                        v-if="!row.flag2&&row.taskOrderStatus !== 26"
                        class="flex items-center justify-between"
                      >
                        <span>{{ row.outgoFeeRecord }}</span>
                        <el-icon
                         v-if="row.taskOrderStatus !== 26"
                          class="cursor-pointer"
                          @click="editProcessPrice(row, $index)"
                          ><Edit
                        /></el-icon>
                      </div>
                      <div v-else-if="row.taskOrderStatus !== 26" class="flex items-center">
                        <el-input
                          ref="inputRef4"
                          v-model="row.num2"
                          placeholder="请输入数量"
                          @blur="
                            () => {
                              row.flag2 = false
                              row.outgoFeeRecord = row.num2
                            }
                          "
                        ></el-input>
                      </div>
                      <div v-else class="flex justify-center"> <el-button  type="primary" size="small" link @click="()=>{
                        router.push({
                          name: 'TaskOrderDetail',
                          query: { order: row.taskOrderNo }
                        })
                      }">查看</el-button></div>
                     
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </el-tab-pane>
            <el-tab-pane label="事项" name="second">
              <el-input
                v-model="form.completeAction"
                placeholder=""
                type="textarea"
                rows="10"
              ></el-input>
            </el-tab-pane>
          </el-tabs>
          <el-form-item class="mt-4" label="外发总费用" prop="outgoActualAmount">
            <el-input v-model="form.outgoActualAmount"></el-input>
          </el-form-item>
          <el-form-item label="附图" prop="sendRecvPicRecord">
            <el-upload
              class="avatar-uploader"
              :show-file-list="false"
              :before-upload="handleBeforeUpload"
              :http-request="(opts) => uploadImage(opts)"
            >
              <img
                v-if="form.sendRecvPicRecord"
                :src="form.sendRecvPicRecord"
                class="avatar"
              />
              <el-icon v-else class="avatar-uploader-icon">
                <Plus />
              </el-icon>
            </el-upload>
          </el-form-item>
          <el-button
            type="primary"
            class="w-full"
            @click="submit"
            :loading="btnLoading"
            >提交
          </el-button>
        </el-form>
      </div>
      <select-staff
        v-if="selectOutgoFollowUser"
        :open="selectOutgoFollowUser"
        single
        :default-codes="form.outgoFollowUser ? [form.outgoFollowUser] : []"
        @close="selectOutgoFollowUser = false"
        @add="handleSelectFollowUser"
      />
    </div>
  </div>
</template>
<script lang="tsx" setup>
import { computed, ref, reactive, watchEffect } from 'vue'
import { RequestAPI, TaskAPI, OutgoAPI } from '@api/index'
import { QiyinAPI } from '@/api/system'
import to from 'await-to-js'
import { ElMessage } from 'element-plus'
import * as imageConversion from 'image-conversion'
import 'cropperjs/dist/cropper.css'
import { useRoute, useRouter } from 'vue-router'
import selectStaff from '@/components/SelectStaff/index.vue'

const props = defineProps({
  details: {
    type: Object,
    default: null
  },
  file: {
    type: Object,
    default: null
  }
})
const route = useRoute()
const router = useRouter()
const emit = defineEmits(['submit'])
const activeName = ref('first')
const getMerchantLoading = ref(false)
const selectOutgoFollowUser = ref(false)
const formRef = ref(null)
const btnLoading = ref(false)
const loading = ref(true)
const process = ref(null)
const selectProcessName = ref({})
const merchantOrderDetail = ref(null)
const outgoMerchant = ref(null)
const inputRef1 = ref()
const inputRef2 = ref()
const inputRef3 = ref()
const inputRef4 = ref()
const processTableRef = ref(null)
const sourceTableRef = ref(null)

const form = reactive({
  outgoOrderNo: route.query.merchantOrder as string,
  outgoFollowUser: null,
  outgoMerchant: 0,
  outgoMerchantName: '',
  outgoOpeator: 0,
  outgoOpeateTime: '',
  completeAction: '',
  completeProcess: '',
  sendRecvPicRecord: '',
  outgoFeeRecord: 0,
  outgoActualAmount:''
})
const formValue = ref()

const rules = reactive({
  outgoMerchantId: [{ required: true, message: '外发厂家', trigger: 'change' }],
  outgoFollowUser: [
    { required: true, message: '请选择完成人员', trigger: 'change' }
  ],
  completeAction: [
    {
      required: false,
      message: '完成工序,外发事项 2项需任填一项',
      trigger: 'blur',
      validator: (rule, value) => {
        return new Promise<void>((resolve, reject) => {
          if (!form.completeAction && !form.completeProcess) {
            reject('完成工序,外发事项 2项需任填一项') // reject with error message
          } else {
            resolve()
          }
        })
      }
    }
  ],
  completeProcess: [
    {
      required: false,
      message: '完成工序,外发事项 2项需任填一项',
      trigger: 'blur',
      asyncValidator: (rule, value) => {
        return new Promise<void>((resolve, reject) => {
          if (!form.completeAction && !form.completeProcess) {
            reject('完成工序,外发事项 2项需任填一项') // reject with error message
          } else {
            resolve()
          }
        })
      }
    }
  ],
  outgoActualAmount: [{ required: true, message: '请填写费用', trigger: 'blur' }],
  sendRecvPicRecord: [
    { required: true, message: '请添加附图', trigger: 'blur' }
  ]
})

function handleBeforeUpload(file: any) {
  return new Promise((resolve) => {
    imageConversion.compressAccurately(file, 100).then((res) => {
      resolve(res)
    })
  })
}

async function uploadImage(opts: any) {
  const res = (await QiyinAPI.upload(opts.file)) as any
  form.sendRecvPicRecord = res.urls
}

function handleSelectFollowUser([val]) {
  form.outgoFollowUser = val
  formRef.value.validateField('outgoFollowUser')
  selectOutgoFollowUser.value = false
}

function handleMenuCheckChange(data, check, subCheck) {
  console.log(data)
  data.checked = check
  // formValue.value.setChecked(data.index, check, false)
  // if (data.children !== null) {
  //   data.children.forEach((element) => {
  //     formValue.value.setChecked(element.index, check, false)
  //   })
  // }
  // let list = formValue.value.getCheckedNodes().map((val) => val.taskOrderNo)
  // // console.log(formValue.value.setCheckedNodes());
  // form.completeProcess = list.join(',')
}

const defaultProps = {
  children: 'children',
  label: 'label',
  disabled: 'disable'
}

async function init() {

  loading.value = true
  await getOutgoMerchant()
  let err, res
  ;[err, res] = await to(
    OutgoAPI.getDetails({
      outgoOrderNo: form.outgoOrderNo
    })
  )
  if (!err) {
    merchantOrderDetail.value = res.data
    form.outgoMerchantId = res.data.outgoMerchantId
    form.outgoMerchantName = res.data.outgoMerchantName
    form.outgoFollowUser = {
      userId: res.data.outgoFollowUser,
      userName: res.data.outgoFollowUserName
    }
    merchantOrderDetail.value.sourceList.forEach((item) => {
      item.outgoFeeRecord=0
      item.sourceRealCount=item.sourceNeedCount
      
    })
    merchantOrderDetail.value.taskOrderVoList.forEach((item) => {
      item.outgoFeeRecord=0
      item.taskOrderRealInputCount=item.taskOrderPlanInputCount
     
    })
    setTimeout(() => {
    let arr=  merchantOrderDetail.value.taskOrderVoList.filter((item)=>item.taskOrderStatus !== 26)
    if(arr.length){
     
      processTableRef.value.toggleAllSelection(true)
    }
    sourceTableRef.value.toggleAllSelection(true)

    }, 200)
  }
  
  // ;[err, res] = await to(
  //   OutgoAPI.getTaskByOutOrder({
  //     outgoOrderNo: form.outgoOrderNo as string
  //   })
  // )
  // if (!err) {
  //   console.log(res.data)
  //   const list = res.data
  //   list.forEach((v, i) => {
  //     v.index = i + 1
  //     v.children = findChildren(v.child, res.data, i + 1)
  //   })

  //   process.value = list
  //   console.log(process.value, 333)
  // }

  loading.value = false
}

function handleNodeClick(data, node) {
  if (data.disable) return
  formValue.value?.setChecked(data, !node.checked)
}

function findChildren(child, src, index: string) {
  const result = []
  if (!child) return result
  for (const task of src) {
    if (child.indexOf(task.taskOrderNo) > -1) {
      result.push(JSON.parse(JSON.stringify(task)))
    }
  }
  result.forEach((a, i) => {
    a.index = `${index}.${i + 1}`
    console.log(index, i, a.taskOrderNo)
    a.children = findChildren(a.child, src, `${index}.${i + 1}`)
  })
  return result
}

async function getOutgoMerchant() {
  if (outgoMerchant.value) return
  getMerchantLoading.value = true
  const [err, res] = await to(OutgoAPI.getMerchantMainList({}))
  if (!err) {
    outgoMerchant.value = res.data
  }
  getMerchantLoading.value = false
}

async function submit() {
  if (!formRef.value) return
  const valid = await formRef.value.validate()
  if (!valid) return
  if (activeName.value === 'first') {
   
    const processList = processTableRef.value.getSelectionRows()
    if ( processList.length === 0) {
      ElMessage.error('请选择工序')
      return
    }
  }
  if (activeName.value === 'second') {
    if (!form.completeAction) {
      ElMessage.error('请填写外发事项')
      return
    }
  }
  const body={
      ...form,
      outgoFollowUser: form.outgoFollowUser.userId,
      outgoFeeRecord: Math.round(form.outgoFeeRecord * 100)

    }
    outgoMerchant.value.forEach((item) => {
      if(item.outgoMerchantId === form.outgoMerchantId){
        body.outgoMerchantName = item.outgoMerchantName
      }
    })
    if(activeName.value === 'first'){
      const sourceList = sourceTableRef.value.getSelectionRows()
      const processList = processTableRef.value.getSelectionRows()
      body.sourceList=sourceList
      body.taskOrderList=processList
      delete body.completeAction
    }
  btnLoading.value = true

  const [err, res] = await to(
    OutgoAPI.saveOutgoOrderRecord(body)
  )
  if (!err) {
    ElMessage.success(res.msg)
    emit('submit')
    router.push({
      name: 'TaskOrderList'
    })
  }
  btnLoading.value = false
}
const editSourceNum = (row, index) => {
  row.flag = true
  row.num = row.sourceRealCount
  setTimeout(() => {
    inputRef1.value.focus()
  }, 100)
}
const editSourcePrice = (row, index) => {
  row.flag2 = true
  row.num2 = row.outgoFeeRecord
  setTimeout(() => {
    inputRef2.value.focus()
  }, 100)
}
const editProcessNum = (row, index) => {
  row.flag = true
  row.num = row.taskOrderRealInputCount
  setTimeout(() => {
    inputRef3.value.focus()
  }, 100)
}
const editProcessPrice = (row, index) => {
  row.flag2 = true
  row.num2 = row.outgoFeeRecord
  setTimeout(() => {
    inputRef4.value.focus()
  }, 100)
}
const selectable=(row,index)=>{
  return row.taskOrderStatus !== 26
}
init()
</script>
<style lang="scss" scoped>
#crop-img-wrapper {
  .cropper-crop-box {
    &::after {
      content: ' ';
      position: absolute;
      border: 3px dashed red;
      width: 40%;
      height: 20%;
      left: 30%;
      top: 40%;
    }
  }
}

.scrollbar-demo-item {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 50px;
  margin: 10px;
  text-align: center;
  border-radius: 4px;
  background: var(--el-color-primary-light-9);
  color: var(--el-color-primary);
}
</style>
