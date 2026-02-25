<template>
  <div class="flex space-x-4">
    <div class="w-6/12">
      <div class="max-h-[450px] overflow-auto">
        <div v-if="props.attr.oldAttr.length">
          <div class="cursor-pointer flex items-center">
            <el-icon class="mr-1" @click="expand.oldAttr = !expand.oldAttr">
              <CaretBottom v-if="expand.oldAttr" />
              <CaretLeft v-else />
            </el-icon>
            <div>
              <el-checkbox
                :key="Math.random()"
                :indeterminate="checkIsIndeterminate('oldAttr')"
                @change="(val) => handleCheckAllChange(val, 'oldAttr')"
                :checked="
                  props.attr.oldAttr.length === props.attr.oldSelectAttr.length
                "
              >
                全选
              </el-checkbox>
            </div>
          </div>
          <div class="ml-6" v-if="expand.oldAttr">
            <el-checkbox-group
              v-model="props.attr.oldSelectAttr"
              class="grid grid-cols-3"
            >
              <el-checkbox
                v-for="attr in props.attr.oldAttr"
                :key="attr[keyMappings.developValue]"
                :label="attr"
                class="[&_.el-checkbox\_\_label]:overflow-hidden"
              >
                {{ attr[keyMappings.displayValue] }}
              </el-checkbox>
            </el-checkbox-group>
          </div>
        </div>

        <div v-else>
          <el-empty
            :image-size="50"
            description=" "
            class="!p-2 ![&_.el-empty\_\_description]:text-sm"
          ></el-empty>
        </div>
      </div>
    </div>
    <div class="w-6/12">
      <div>
        <div class="max-h-[450px] overflow-auto">
          <div v-if="props.attr.newAttr.length">
            <div class="flex items-center">
              <el-icon class="mr-1" @click="expand.newAttr = !expand.newAttr">
                <CaretBottom v-if="expand.newAttr" />
                <CaretLeft v-else />
              </el-icon>
              <div>
                <el-checkbox
                  :key="Math.random()"
                  :indeterminate="checkIsIndeterminate('newAttr')"
                  @change="(val) => handleCheckAllChange(val, 'newAttr')"
                  :checked="
                    props.attr.newAttr.length ===
                    props.attr.newSelectAttr.length
                  "
                >
                  全选
                </el-checkbox>
              </div>
            </div>
            <div class="ml-6" v-if="expand.newAttr">
              <el-checkbox-group
                v-model="props.attr.newSelectAttr"
                class="grid grid-cols-3"
              >
                <el-checkbox
                  v-for="attr in props.attr.newAttr"
                  :key="attr.attrLimitDevelopValue"
                  :label="attr"
                  class="[&_.el-checkbox\_\_label]:overflow-hidden"
                >
                  {{ attr[keyMappings.displayValue] }}
                </el-checkbox>
              </el-checkbox-group>
            </div>
          </div>
          <div v-else>
            <el-empty
              :image-size="50"
              description=" "
              class="!p-2 ![&_.el-empty\_\_description]:text-sm"
            ></el-empty>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
const props = defineProps({
  attrCode: {
    type: String,
    default: ''
  },
  attrType: {
    type: String,
    default: 'craft'
  },
  attr: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['close', 'success'])

const expand = reactive({
  oldRepeat: false,
  newRepeat: false,
  newAttr: true,
  oldAttr: true
})

const keyMappings = computed(() => {
  if (props.attrType === 'craft') {
    return {
      developValue: 'attrLimitDevelopValue',
      displayValue: 'attrLimitDisplayValue'
    }
  } else if (props.attrType === 'process') {
    return {
      developValue: 'developValue',
      displayValue: 'displayValue'
    }
  } else if (props.attrType === 'product') {
    return {
      developValue: 'attrValueDevelop',
      displayValue: 'attrValueDisplay'
    }
  } else {
    return {
      developValue: 'machineAttrDevelopValue',
      displayValue: 'machineAttrDisplayValue'
    }
  }
})

function handleCheckAllChange(val, attrType) {
  if (attrType === 'oldAttr') {
    props.attr.oldSelectAttr = val ? props.attr.oldAttr : []
  } else {
    props.attr.newSelectAttr = val ? props.attr.newAttr : []
  }
}

function checkIsIndeterminate(attrType) {
  const currentSelectedAttr =
    attrType === 'oldAttr' ? props.attr.oldSelectAttr : props.attr.newSelectAttr

  if (!currentSelectedAttr.length) return false
  const selectAbleAttr =
    attrType === 'oldAttr' ? props.attr.oldAttr : props.attr.newAttr
  if (!selectAbleAttr.length) return false

  return selectAbleAttr.length !== currentSelectedAttr.length
}

function isAttrRepeat(attr, type) {
  if (type === 'oldAttr') {
    return props.attr.newAttr.some(
      (i) =>
        i[keyMappings.value.developValue] ===
          attr[keyMappings.value.developValue] &&
        i[keyMappings.value.displayValue] ===
          attr[keyMappings.value.displayValue]
    )
  } else {
    return props.attr.oldAttr.some(
      (i) =>
        i[keyMappings.value.developValue] ===
          attr[keyMappings.value.developValue] &&
        i[keyMappings.value.displayValue] ===
          attr[keyMappings.value.displayValue]
    )
  }
}
</script>
