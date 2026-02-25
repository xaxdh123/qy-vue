<template>
  <div class="app-container">
    <el-container>
      <el-main
        ><el-row>
          <el-col :span="24">
            <div class="append-header">
              <router-link
                to="craft"
                style="display: flex"
                class="hover:text-blue-500 transition-colors"
              >
                <el-icon :size="24" style="margin: auto">
                  <Back />
                </el-icon>
                <h2>
                  {{ route.query.title }}
                </h2>
              </router-link>
            </div>
          </el-col>
        </el-row>
        <el-row style="margin-bottom: 40px" justify="end">
          <el-button type="primary" @click="attrListFlag = true">选择属性</el-button>
          <el-button type="danger" @click="delList">批量删除</el-button></el-row
        >
        <el-row>
          <el-table
            :data="attrList"
            style="width: 100%"
            @selection-change="handleSelectionChange"
            border
          >
            <el-table-column type="selection" width="55" align="center" />
            <el-table-column label="出参值" prop="attrLimitDisplayValue" align="center" />
            <el-table-column label="入参值" prop="attrLimitDevelopValue" align="center" />
            <el-table-column label="关联表单" align="center" prop="form.formName" />

            <el-table-column label="操作" align="center"
              ><template #default="{ row, $index }"
                ><span class="btn" @click="openForm(row)">关联表单</span
                ><span class="del" @click="del($index)">删除</span></template
              ></el-table-column
            ></el-table
          ></el-row
        >
        <div class="buttton">
          <el-button type="primary" @click="save" v-loading="submitLoading"
            >提交</el-button
          >
        </div>
        <!-- <div style="margin-top: 180px">
          <Log v-if="route.query.code" :code="route.query.code"></Log>
        </div> -->
      </el-main>
      <Form
        v-if="formFlag"
        :open="formFlag"
        @save="saveForm"
        :defaultCodes="row.form ? [row.form] : []"
        selection="single"
        @close="formFlag = false"
      ></Form>
      <Attr
        :attrListFlag="attrListFlag"
        :selectData="attrList"
        @close="attrListFlag = false"
        @saveAttr="saveAttr"
      ></Attr>
    </el-container>
  </div>
</template>
<script setup>
import { ref, reactive, onMounted } from "vue";
import TechnologyAPI from "@/api/__generated__/Technology";
import { ElMessage } from "element-plus";
import { useRoute, useRouter } from "vue-router";
import Form from "@/components/SelectForm";
import Attr from "./Attr.vue";

const { saveFormRelByAttr, getCraftToFormRel } = TechnologyAPI;
const attrList = ref([]);
const route = useRoute();
const router = useRouter();
const formFlag = ref(false);
const attrFlag = ref(false);
const selection = ref([]);
const attrListFlag = ref(false);
const row = ref([]);
const submitLoading = ref(false);
const openForm = (val) => {
  formFlag.value = true;
  row.value = val;
  attrFlag.value = true;
};
const closeForm = () => {
  formFlag.value = false;
};

const getCraftAttrForm = async () => {
  const { data } = await getCraftToFormRel({ code: route.query.code });
  attrList.value = data;
  attrList.value.map((item) => {
    item.form = {
      formCode: item.formCode,
      formName: item.formName,
    };
  });
};
getCraftAttrForm();
const saveAttr = (val) => {
  attrList.value.map((item) => {
    val.map((item2) => {
      if (item.attrLimitDevelopValue === item2.attrLimitDevelopValue) {
        item2.form = item.form;
      }
    });
  });
  attrList.value = val;

  attrListFlag.value = false;
};

const handleSelectionChange = (val) => {
  selection.value = val;
};
const saveForm = (val) => {
  if (val.length) {
    row.value.form = val[0];
  } else {
    delete row.value.form;
  }

  closeForm();
  attrFlag.value = false;
};
const save = async () => {
  if (attrList.value.length) {
    let arr = [];
    let flag = true;
    attrList.value.map((item) => {
      if (item.form != null) {
        let obj = {
          effectCraftCode: route.query.code,
          attrCode: item.attrCode,
          attrLimitDevelopValue: item.attrLimitDevelopValue,
          formCode: item.form.formCode,
        };

        arr.push(obj);
      } else {
        flag = false;
      }
    });
    if (flag) {
      try {
        const data = await saveFormRelByAttr(arr);
        if (data.code == 200) {
          router.push({ path: "craft" });
          ElMessage({
            message: "工艺属性编辑成功",
            type: "success",
          });
        }
        submitLoading.value = false;
      } catch (err) {
        submitLoading.value = false;
      }
    } else {
      submitLoading.value = false;
      ElMessage.error("请选择表单");
    }
  } else {
    try {
      const data = await saveFormRelByAttr([{ effectCraftCode: route.query.code }]);
      if (data.code == 200) {
        router.push({ path: "craft" });
        ElMessage({
          message: "工艺属性编辑成功",
          type: "success",
        });
      }
      submitLoading.value = false;
    } catch (err) {
      submitLoading.value = false;
    }
  }
};
const del = (i) => {
  attrList.value.splice(i, 1);
};
const delList = () => {
  attrList.value = attrList.value.filter(
    (item1) =>
      !selection.value.some(
        (item2) => item2.attrLimitDevelopValue === item1.attrLimitDevelopValue
      )
  );
};
</script>
<style scoped lang="scss">
.el-input {
  width: 150px;
  height: 32px;
  margin-right: 10px;
}
.el-select {
  width: 150px;
  margin: 0;
  margin-right: 10px;
  margin-bottom: 10px;
}
.text {
  display: inline-block;
  line-height: 32px;
  height: 32px;
}
.buttton {
  position: fixed;
  bottom: 30px;
  left: 230px;
  z-index: 2000;
}
.del {
  cursor: pointer;
  color: red;
}
.el-select {
  width: 200px;
}
.el-input {
  width: 200px;
}

.input__wrapper {
  padding: 0;
}
.tag-wrapper {
  display: inline-block;
}
.el-tag {
  cursor: pointer;
}
.btn {
  color: #165dff;
  cursor: pointer;
  margin-right: 5px;
}
.append-header {
  display: flex;
  align-items: center;
  .el-icon {
    font-size: 1.3rem;
    margin-right: 8px;
    cursor: pointer;
  }
}
.el-tag {
  margin-right: 5px;
  margin-bottom: 5px;
}
</style>
