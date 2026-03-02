<template>
  <!-- <div> -->
  <qy-table
    size="small"
    row-key="recordId"
    :height="props.height"
    :data="recordLists"
    :cell-style="columnStyle"
    @selection-change="handleSelect"
    border
  >
    <cols />
  </qy-table>
  <!-- </div> -->
</template>

<script setup name="User" lang="jsx">
import { useRouter } from 'vue-router'
import { BoardAPI } from '@api/index'
import to from 'await-to-js'
import {
  dayjs,
  ElMessage,
  ElMessageBox,
  ElSelect,
  ElOption
} from 'element-plus'
import { useCol, useHeight, useCreateInstance } from '@qiyin/hooks'
import daban from './daban.vue'
import { getCurrentInstance } from 'vue'
import { GlobalAPI } from '@api/index'
import { ref, unref } from 'vue'
import { useClipboard } from '@vueuse/core'
import clsx from 'clsx'

const { text, copy, copied, isSupported } = useClipboard()
const props = defineProps({
  data: {
    type: Array,
    default: []
  },
  isOperation: {
    type: Boolean,
    default: true
  },
  boardData: {
    type: Object,
    default: null
  },
  allData: {
    type: Object,
    default: null
  },
  height: {
    type: String,
    default: '330px'
  },
  isBatch: {
    type: Boolean,
    default: false
  }
})

const createInstance = useCreateInstance(getCurrentInstance())
const boardList = ref(props.boardData)
const allList = ref(props.allData)
const recordLists = ref(props.data)
const copyValue = ref()
const showRemark = ref({
  content: '',
  remark: '',
  createTime: '',
  createUserName: ''
})
const emit = defineEmits(['changeTalbe', 'changeBatch'])
const selection = ref([])
const { cols, updateCol } = useCol(
  computed(() => {
    let nemuData = [
      {
        type: 'setup'
      },
      {
        label: 'id',
        prop: 'recordId',
        width: 40
      },
      {
        label: '设计图',
        type: 'image',
        prop: 'fileImage',
        width: 60,
        align: 'center',
        image: {
          trigger: 'click'
        }
      },
      {
        label: '文件名',
        prop: 'fileName',
        width: 550,
        copy: true
      },
      {
        label: '地址',
        prop: 'address',
        width: 400,
        copy: true
      },
      {
        label: '备注',
        prop: 'remark',
        width: 300
      },
      {
        label: '状态(点击查看更多信息或大版详情)',
        width: 450,
        render(h, { row }) {
          return <div class="flex">{statusFunc(row)}</div>
        },
        showOverflowTooltip: false
      },
      {
        label: '附图',
        type: 'image',
        prop: 'remarkImage',
        width: 60,
        align: 'center',
        image: {
          trigger: 'click'
        }
      },
      {
        label: '创建人',
        prop: 'createUserName'
      },
      {
        label: '创建时间',
        prop: 'createTime',
        width: 120,
        render(h, { row }) {
          return dayjs(new Date(row.createTime)).format('MM-DD HH:mm:ss')
        }
      },
      {
        label: '操作',
        type: 'menu',
        fixed: 'right',
        menus({ row }) {
          let changgui = boardList.value?.isNormal
          // let changgui = boardList.value?.filter(
          //   (val) => val.boardId === row.boardId
          // )[0].isNormal
          let menus_item = [
            {
              label: '新增地址',
              function() {
                // deal(row)
                ElMessageBox.prompt('请输入地址', 'Tip', {
             
           
                })
                  .then(async({ value }) => {

                 const res=await  BoardAPI.addBoardAddress({
                    recordId: row.recordId,
                    address: value
                   })
                   if(res.code===200){
                    ElMessage.success('新增地址成功')
                    submit(row, BoardAPI.finishBoardRecord, '处理留言白板')
                   }
                  })
                  .catch(() => {
                 
                  })
              }
            },
            {
              label: '删除',
              function() {
                // deal(row)
                submit(row, BoardAPI.delBoardRecord, '删除看板记录')
              }
            }
            // {
            //   label: '复制',
            //   function() {
            //     // deal(row)
            //     copy(row, BoardAPI.createBoardRecord, '处理留言白板')
            //   }
            // }
          ]
          if (row.state === 'GC-BOD-BACK') {
            menus_item.push({
              label: '处理',
              function() {
                // deal(row)
                submit(row, BoardAPI.finishBoardRecord, '处理留言白板')
              }
            })
          }
          if (changgui) {
            if (row.state === 'GC-BOD-CREATE') {
              menus_item.push(
                {
                  label: '处理',
                  function() {
                    // deal(row)
                    submit(row, BoardAPI.finishBoardRecord, '处理留言白板')
                  }
                },
                {
                  label: '驳回',
                  function() {
                    // boHui(row)
                    submit(row, BoardAPI.overruleBoardRecord, '驳回留言白板')
                  }
                }
              )
            }
          } else {
            if (
              row.state === 'GC-BOD-CREATE' ||
              row.state === 'GC-BOD-E-TYPE'
            ) {
              menus_item.push(
                {
                  label: '今日不出',
                  function() {
                    // bukewanc(row)
                    submit(
                      row,
                      BoardAPI.todayNotCanBoardRecord,
                      '今日不可完成留言白板'
                    )
                  }
                },
                {
                  label: '今日能出',
                  function() {
                    // kewanc(row)
                    submit(
                      row,
                      BoardAPI.todayCanBoardRecord,
                      '今日能完成留言白板'
                    )
                  }
                },
                {
                  label: '驳回',
                  function() {
                    // boHui(row)
                    submit(row, BoardAPI.overruleBoardRecord, '驳回留言白板')
                  }
                }
              )
            }
          }

          return [...menus_item]
        }
      }
    ]

    // 没有操作
    if (!props.isOperation) {
      nemuData = nemuData.filter((val) => val.type !== 'menu')
      nemuData.push(
        {
          label: '完成人',
          prop: 'completeUserName'
        },
        {
          label: '完成时间',
          prop: 'completeTime',
          width: 120,
          render(h, { row }) {
            return dayjs(new Date(row.completeTime)).format('MM-DD HH:mm:ss')
          }
        }
      )
    }

    if (props.isBatch) {
      nemuData = [
        {
          type: 'selection'
        },
        ...nemuData
      ]
    }
    return nemuData
  }),
  { showOverflowTooltip: true, id: 'MessageDashboardTable' }
)

function copySelection(data) {
  copy(data)
  ElMessage.success('复制成功')
}

// 本条board数据
watch(
  () => props.boardData,
  async () => {
    boardList.value = props.boardData
  }
)

watch(
  () => props.isBatch,
  async () => {
    if (props.isBatch) {
      updateCol((colRef, forceUpdate) => {
        colRef.value = [{ type: 'selection' }, ...colRef.value]
        forceUpdate()
      })
    } else {
      updateCol((colRef, forceUpdate) => {
        colRef.value = colRef.value.filter((i) => i.type !== 'selection')
        forceUpdate()
      })
    }
  }
)

// 全部数据 是为了[复制]这个功能
watch(
  () => props.allData,
  async () => {
    allList.value = props.allData
  }
)

// 表格数据
watch(
  () => props.data,
  () => {
    recordLists.value = props.data
  }
)

function handleSelect(select) {
  selection.value = select
  emit('changeBatch', selection.value)
}

// 状态赋值
function statusFunc(row) {
  if (!boardList.value) return
  let li = []

  // 找到本条board的全部状态

  // row 本条记录单数据
  if (row.state === 'GC-BOD-BACK') {
    row.background = '#fffafa'
  }

  boardList.value?.stateNameList?.forEach((val, index) => {
    let check = <span class="icon-[ic--twotone-radio-button-checked]"></span>
    let nocheck = (
      <span class="icon-[ic--twotone-radio-button-unchecked]"></span>
    )
    let icon2 = nocheck
    let color = 'text-gray-500 hover:text-gray-600'
    const completeColor = 'text-green-500 hover:text-green-600'
    let status = 'wait'
    let typeNo = null

    let content = ''
    let remark = ''
    let createTime = ''
    let createUserName = ''

    function pipei(id) {
      let show = row.recordExtra?.find((v) => v.newState == id)
      content = show.content
      remark = show.remark
      createTime = show.createTime
      createUserName = show.createUserName
    }

    if (val.id === 'GC-BOD-CREATE' && row.createTime) {
      icon2 = check
      color = completeColor
      status = 'finish'
      // pipei()
      remark = row?.remark
    }
    if (val.id === 'GC-BOD-COMPL' && row.completeTime) {
      icon2 = check
      color = completeColor
      status = 'finish'

      let show = row.recordExtra?.find((v) => v.newState == 'GC-BOD-COMPL')
      // content = show.content
      remark = show.remark
      createTime = show.createTime
      createUserName = show.createUserName
    }
    if (
      val.id === 'GC-BOD-E-HUR' &&
      row.recordExtra?.find((v) => v.newState == 'GC-BOD-E-HUR')
    ) {
      icon2 = check
      color = completeColor
      status = 'finish'
      pipei('GC-BOD-E-HUR')
    }
    if (
      val.id === 'GC-BOD-E-TYPE' &&
      row.recordExtra?.find((v) => v.newState == 'GC-BOD-E-TYPE')
    ) {
      icon2 = check
      color = 'text-blue-500'
      status = 'finish'
      typeNo = row.recordExtra?.find(
        (v) => v.newState == 'GC-BOD-E-TYPE'
      ).content
      pipei('GC-BOD-E-TYPE')
    }
    if (
      val.id === 'GC-BOD-E-MARK-D' &&
      row.recordExtra?.find((v) => v.newState == 'GC-BOD-E-MARK-D')
    ) {
      icon2 = check
      color = completeColor
      status = 'finish'
      pipei('GC-BOD-E-MARK-D')
    }
    if (
      val.id === 'GC-BOD-BACK' &&
      row.recordExtra?.find((v) => v.newState == 'GC-BOD-BACK')
    ) {
      icon2 = check
      color = 'text-red-500 hover:text-red-600'
      status = 'finish'
      pipei('GC-BOD-BACK')
    }
    if (
      val.id === 'GC-BOD-E-MARK-U' &&
      row.recordExtra?.find((v) => v.newState == 'GC-BOD-E-MARK-U')
    ) {
      icon2 = check
      color = 'text-red-500 hover:text-red-600'
      status = 'finish'
      pipei('GC-BOD-E-MARK-U')
    }

    if (typeNo !== null) {
      li.push(
        <ElPopover
          visible={false}
          placement="bottom"
          title="更多信息"
          width={200}
          trigger="click"
        >
          {{
            reference() {
              return (
                <div
                  class={clsx(
                    'flex flex-col items-center justify-center justify-items-center cursor-pointer',
                    color,
                    typeNo ? 'w-[90px]' : 'w-[60px]'
                  )}
                >
                  <div class="text-[0.6rem] font-bold flex items-center   justify-center">
                    <el-icon class="classIcon mr-1">{icon2}</el-icon>
                    <div>
                      {typeNo.split(',').map((item) => (
                        <div
                          onClick={() =>
                            onClickOutside(index, row, val.id, item)
                          }
                          class="hover:text-blue-600 leading-3"
                        >
                          {item}
                        </div>
                      ))}
                    </div>
                  </div>
                  {remark && (
                    <div class=" text-[10px] w-[80px] text-center truncate leading-4">
                      {remark}
                    </div>
                  )}
                </div>
              )
            },
            default() {
              return (
                <div class="grid  grid-cols-4 items-center ">
                  <div class="text-xs">备注</div>
                  <div class="text-sm  col-span-3"> {remark}</div>
                  <div class="text-xs">内容</div>
                  <div class="text-sm  col-span-3"> {content} </div>
                  <div class="text-xs">创建</div>
                  <div class="text-sm  col-span-3">
                    {' '}
                    {dayjs(createTime).format('YYYY-MM-DD HH:mm:ss')}{' '}
                  </div>
                  <div class="text-xs">人员</div>

                  <div class="text-sm  col-span-3"> {createUserName} </div>
                </div>
              )
            }
          }}
        </ElPopover>
      )
    } else {
      li.push(
        <ElPopover
          placement="bottom"
          title="更多信息"
          width={200}
          trigger="click"
        >
          {{
            reference() {
              return (
                <div
                  class={clsx(
                    'flex flex-col  justify-center items-center  cursor-pointer ',
                    color,
                    remark ? 'w-[80px]' : 'w-[60px]'
                  )}
                  onClick={() => onClickOutside(index, row, val.id)}
                >
                  <div class="text-[0.6rem] font-bold flex items-center   ">
                    <el-icon class="classIcon mr-1">{icon2}</el-icon>
                    {val.name}
                  </div>
                  {remark && (
                    <div class=" text-[10px] w-[80px] text-center truncate leading-4">
                      {remark}
                    </div>
                  )}
                </div>
              )
            },
            default() {
              return (
                <div class="grid  grid-cols-4  items-center">
                  <div class="text-xs">备注</div>
                  <div class="text-sm  col-span-3"> {remark}</div>
                  <div class="text-xs">内容</div>
                  <div class="text-sm  col-span-3"> {content} </div>
                  <div class="text-xs">创建</div>
                  <div class="text-sm  col-span-3">
                    {' '}
                    {dayjs(createTime).format('YYYY-MM-DD HH:mm:ss')}{' '}
                  </div>
                  <div class="text-xs">人员</div>
                  <div class="text-sm  col-span-3"> {createUserName} </div>
                </div>
              )
            }
          }}
        </ElPopover>
      )
    }
  })
  return li
}

function columnStyle(col) {
  return {
    background: col.row.background
  }
}

// function copy(data, api, tip) {
//   ElMessageBox({
//     title: '复制留言白板',
//     message: () =>
//       h(
//         ElSelect,
//         {
//           modelValue: copyValue.value,
//           inputPlaceholder: '请选择留言白板',
//           'onUpdate:modelValue': (val) => {
//             copyValue.value = val
//           }
//         },
//         () =>
//           allList.value?.map((item) => {
//             return h(ElOption, {
//               label: item.boardName,
//               value: item.boardId,
//               disabled: data.boardId === item.boardId
//             })
//           })
//       )
//   }).then(async () => {
//     let body = {
//       fileName: data.fileName,
//       remark: data.remark,
//       remarkImage: data.remarkImage,
//       boardId: copyValue.value
//     }
//     const [err, res] = await to(api(body))
//     if (!err) {
//       ElMessage.success('复制成功')
//       // getList()

//       emit('changeTalbe')
//       copyValue.value = ''
//     }
//   })
// }

function copyBoarder(data, id, name) {
  ElMessageBox({
    title: '移动白板',
    message: `确认将该记录移动到${name}看板中吗？`,
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '复制中...'
        let body = {
          fileName: data.fileName,
          remark: data.remark,
          remarkImage: data.remarkImage,
          boardId: id,
          createUser: data.createUser
        }
        const [err, res] = await to(BoardAPI.createBoardRecord(body))
        instance.confirmButtonLoading = false
        if (!err) {
          ElMessage.success('复制成功')
          emit('changeTalbe')
          done()
        }
      } else {
        emit('changeTalbe')
        done()
      }
    }
  })
}

async function submit(data, api, tip) {
  ElMessageBox.prompt('确定提交?', tip, {
    confirmButtonText: '确认',
    inputPlaceholder: '请输入备注',
    type: 'warning',
    cancelButtonText: '取消'
  })
    .then(async ({ value }) => {
      const [err, res] = await to(
        api({
          recordId: data.recordId,
          remark: value
        })
      )
      if (err) return
      if (api === BoardAPI.finishBoardRecord && boardList.value.nextBoardId) {
        ElMessage.success('提交成功')
        // if (boardList.value.nextBoardId) {
        // copyBoarder(
        //   data,
        //   boardList.value.nextBoardId,
        //   boardList.value.nextBoardName
        // )
        // } else {
        //   emit('changeTalbe')
        // }
      } else {
        emit('changeTalbe')
        ElMessage.success('提交成功')
      }
    })
    .catch(async (val) => {})
}

function creatDaban(data) {
  const { destroy } = createInstance(
    <daban
      open
      title="大版详情"
      type={data}
      onClose={() => destroy()}
      onAdd={() => {
        destroy()
      }}
    />
  )
}

const onClickOutside = async (refIndex, data, id, type) => {
  if (
    id === 'GC-BOD-E-TYPE' &&
    data.recordExtra.find((val) => val.newState === id)
  ) {
    creatDaban(type)
    return
  } else if (
    data?.recordExtra?.length &&
    data?.recordExtra.find((val) => val.newState === id)
  ) {
    let show = data?.recordExtra.find((val) => val.newState === id)
    showRemark.content = show.content
    showRemark.remark = show.remark
    showRemark.createTime = show.createTime
    showRemark.createUserName = show.createUserName
  } else {
    showRemark.content = ''
    showRemark.remark = ''
    showRemark.createTime = ''
    showRemark.createUserName = ''
  }
}
</script>
